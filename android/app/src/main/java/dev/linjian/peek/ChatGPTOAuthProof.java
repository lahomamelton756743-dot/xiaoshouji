package com.littlephone.app;

import android.util.Base64;
import java.security.SecureRandom;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import android.os.SystemClock;

/** Ephemeral OAuth transaction proof. Never persist or log the verifier. */
final class ChatGPTOAuthProof {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final long TTL_MS = 10 * 60 * 1000L;
    final String state = random();
    final String nonce = random();
    private final String verifier = random();
    private final long created = SystemClock.elapsedRealtime();
    private boolean consumed;

    private static String encode(byte[] bytes) {
        return Base64.encodeToString(bytes, Base64.URL_SAFE | Base64.NO_PADDING | Base64.NO_WRAP);
    }

    private static String random() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return encode(bytes);
    }

    String challenge() throws Exception {
        return encode(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII)));
    }

    synchronized String consume(String returnedState) {
        if (consumed || returnedState == null || returnedState.length() != state.length()
                || SystemClock.elapsedRealtime() - created >= TTL_MS
                || !MessageDigest.isEqual(state.getBytes(StandardCharsets.US_ASCII),
                    returnedState.getBytes(StandardCharsets.UTF_8))) {
            throw new IllegalStateException("Invalid or expired OAuth transaction");
        }
        consumed = true;
        return verifier;
    }
}
