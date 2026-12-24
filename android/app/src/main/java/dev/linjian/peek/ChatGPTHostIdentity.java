package com.littlephone.app;

import android.content.Context;
import android.content.SharedPreferences;
import java.util.UUID;

/** Non-secret installation identifier, independent of OAuth account credentials. */
final class ChatGPTHostIdentity {
    private static final String PREFS = "chatgpt_host_identity";
    private static final String KEY = "ext_agent_host_id";

    private ChatGPTHostIdentity() {}

    static synchronized String getOrCreate(Context context) {
        SharedPreferences prefs = context.getApplicationContext()
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String existing = prefs.getString(KEY, null);
        if (existing != null) {
            if (!existing.startsWith("urn:uuid:"))
                throw new IllegalStateException("Invalid stored host identifier");
            UUID uuid = UUID.fromString(existing.substring(9));
            if (uuid.version() != 4 || !existing.equals("urn:uuid:" + uuid.toString()))
                throw new IllegalStateException("Invalid stored host identifier");
            return existing;
        }
        String id = "urn:uuid:" + UUID.randomUUID().toString();
        if (!prefs.edit().putString(KEY, id).commit())
            throw new IllegalStateException("Unable to persist host identifier");
        return id;
    }
}
