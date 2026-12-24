package com.littlephone.app;

import android.net.Uri;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

/** Single-use IPv4 loopback receiver. Run await() on a background thread. */
final class ChatGPTLoopback implements Closeable {
    private final ServerSocket server;
    private final String path;
    private final ChatGPTOAuthProof proof;
    private final long deadline;

    ChatGPTLoopback(int port, String path, ChatGPTOAuthProof proof) throws IOException {
        if (path == null || !path.matches("/[A-Za-z0-9/_-]+"))
            throw new IllegalArgumentException("Invalid callback path");
        this.path = path;
        this.proof = proof;
        server = new ServerSocket();
        server.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), port), 4);
        deadline = android.os.SystemClock.elapsedRealtime() + 600000L;
    }

    String redirectUri() {
        return "http://127.0.0.1:" + server.getLocalPort() + path;
    }

    static final class Result {
        final String code, verifier, clientId;
        Result(String code, String verifier, String clientId) { this.code = code; this.verifier = verifier; this.clientId = clientId; }
    }

    private static String line(InputStream in) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        for (int i = 0; i < 8192; i++) {
            int b = in.read();
            if (b < 0) throw new EOFException();
            if (b == 10) return bytes.toString("US-ASCII").replace("\r", "");
            bytes.write(b);
        }
        throw new IOException("Request line too long");
    }

    private static void reply(Socket socket, boolean ok) throws IOException {
        String body = ok ? "Authorization received. Return to Guiqi." : "Invalid authorization callback.";
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        OutputStream out = socket.getOutputStream();
        out.write(("HTTP/1.1 " + (ok ? "200 OK" : "400 Bad Request") +
            "\r\nContent-Type: text/plain; charset=utf-8\r\nCache-Control: no-store\r\nConnection: close\r\nContent-Length: " +
            bytes.length + "\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
        out.write(bytes);
        out.flush();
    }

    Result await() throws IOException {
        try {
            while (true) {
                long remaining = deadline - android.os.SystemClock.elapsedRealtime();
                if (remaining <= 0) throw new SocketTimeoutException("Authorization expired");
                server.setSoTimeout((int) remaining);
                try (Socket socket = server.accept()) {
                    socket.setSoTimeout(2000);
                    String[] request = line(socket.getInputStream()).split(" ", -1);
                    if (request.length != 3 || !"GET".equals(request[0]) ||
                        !request[1].startsWith(path + "?")) {
                        reply(socket, false); continue;
                    }
                    Uri uri = Uri.parse("http://127.0.0.1" + request[1]);
                    if (!path.equals(uri.getPath()) || uri.getQueryParameters("state").size() != 1 ||
                        uri.getQueryParameters("code").size() != 1 ||
                        uri.getQueryParameters("client_id").size() > 1 ||
                        uri.getQueryParameter("error") != null) {
                        reply(socket, false); continue;
                    }
                    String code = uri.getQueryParameter("code");
                    if (code == null || code.isEmpty()) { reply(socket, false); continue; }
                    String verifier;
                    try { verifier = proof.consume(uri.getQueryParameter("state")); }
                    catch (IllegalStateException invalid) { reply(socket, false); continue; }
                    try { reply(socket, true); } catch (IOException ignored) {}
                    return new Result(code, verifier, uri.getQueryParameter("client_id"));
                } catch (SocketTimeoutException | EOFException ignored) {
                    // Ignore incomplete local requests until the overall deadline.
                }
            }
        } finally { close(); }
    }

    @Override public void close() throws IOException { server.close(); }
}
