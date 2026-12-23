#!/usr/bin/env python3
"""Gives the local VasyaApp page its own name: https://vasyapp.local, on this computer only.

- Registers the name with the system resolver (dns-sd) for local use, so nothing is announced to the network.
- Forwards port 443 to the TLS port of serve-web.ts; plain http goes to its /open, which picks https only when
  the certificate is trusted, so nobody meets a browser warning. macOS lets a normal user open
  a low port only on all addresses; binding the socket to lo0 keeps it unreachable from other computers.

Usage: local-name.py <name>.local <tls-port>
"""
import asyncio
import signal
import socket
import sys

NAME, TARGET = sys.argv[1], int(sys.argv[2])
IP_BOUND_IF, IPV6_BOUND_IF = 25, 125  # <netinet/in.h>, <netinet6/in6.h>; not in the socket module


def listener(family, port):
    s = socket.socket(family, socket.SOCK_STREAM)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    lo = socket.if_nametoindex("lo0")
    if family == socket.AF_INET6:
        s.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 1)
        s.setsockopt(socket.IPPROTO_IPV6, IPV6_BOUND_IF, lo)
    else:
        s.setsockopt(socket.IPPROTO_IP, IP_BOUND_IF, lo)
    s.bind(("", port))
    s.listen(128)
    s.setblocking(False)
    return s


async def pipe(reader, writer):
    try:
        while data := await reader.read(65536):
            writer.write(data)
            await writer.drain()
        if writer.can_write_eof():
            writer.write_eof()
    except (OSError, asyncio.IncompleteReadError):
        writer.close()


def from_here(writer):
    """A connection from this computer has the same address on both ends; the second check beside lo0."""
    return writer.get_extra_info("peername")[0] == writer.get_extra_info("sockname")[0]


async def forward(reader, writer):
    if not from_here(writer):
        writer.close()
        return
    try:
        up_reader, up_writer = await asyncio.open_connection("127.0.0.1", TARGET)
    except OSError:
        writer.close()
        return
    try:
        await asyncio.gather(pipe(reader, up_writer), pipe(up_reader, writer))
    finally:
        up_writer.close()
        writer.close()


async def redirect(reader, writer):
    if not from_here(writer):
        writer.close()
        return
    try:
        await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), 5)
        writer.write(f"HTTP/1.1 307 Temporary Redirect\r\nLocation: http://127.0.0.1:8791/open\r\n"
                     "Content-Length: 0\r\nConnection: close\r\n\r\n".encode())
        await writer.drain()
    except (OSError, asyncio.TimeoutError, asyncio.IncompleteReadError, asyncio.LimitOverrunError):
        pass
    finally:
        writer.close()


async def register(service, address):
    """One dns-sd process holds one address of the name for as long as it runs."""
    return await asyncio.create_subprocess_exec(
        "/usr/bin/dns-sd", "-lo", "-P", service, "_https._tcp", "local", "443", NAME, address,
        stdout=asyncio.subprocess.DEVNULL)


async def main():
    for family in (socket.AF_INET, socket.AF_INET6):
        await asyncio.start_server(forward, sock=listener(family, 443))
        await asyncio.start_server(redirect, sock=listener(family, 80))
    # Both addresses: with IPv4 alone every lookup waits 5 seconds for an IPv6 answer.
    names = [await register("Vasyapp", "127.0.0.1"), await register("Vasyapp IPv6", "::1")]
    print(f"https://{NAME} -> 127.0.0.1:{TARGET}", flush=True)
    stop = asyncio.Event()
    for sig in (signal.SIGTERM, signal.SIGINT):
        asyncio.get_running_loop().add_signal_handler(sig, stop.set)
    waits = [asyncio.create_task(p.wait()) for p in names]
    stopped = asyncio.create_task(stop.wait())
    await asyncio.wait([stopped, *waits], return_when=asyncio.FIRST_COMPLETED)
    for p in names:
        if p.returncode is None:
            p.terminate()
    await asyncio.gather(*waits)
    sys.exit(0 if stop.is_set() else 1)  # a lost registration: launchd starts this again


asyncio.run(main())
