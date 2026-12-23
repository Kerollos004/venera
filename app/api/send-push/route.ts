import { NextRequest, NextResponse } from "next/server";
import * as webpush from "web-push";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT || "mailto:admin@veneraup.com";

export async function POST(req: NextRequest) {
  try {
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL is missing" },
        { status: 500 }
      );
    }

    if (!publicKey || !privateKey) {
      return NextResponse.json(
        { error: "VAPID keys are missing in environment variables" },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    // تحقق اختياري/موصى به من التوكن لو بعته من الكلاينت
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.replace("Bearer ", "").trim();
      const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
      if (authError || !authData.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    webpush.setVapidDetails(subject, publicKey, privateKey);

    const body = await req.json();
    const { userId, title, message, url } = body as {
      userId?: string;
      title?: string;
      message?: string;
      url?: string;
    };

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const { data: subs, error } = await supabaseAdmin
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
      .eq("user_id", userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!subs || subs.length === 0) {
      return NextResponse.json(
        { success: false, sentCount: 0, totalSubscriptions: 0, error: "No subscriptions found" },
        { status: 200 }
      );
    }

    const payload = JSON.stringify({
      title: title || "Venera",
      body: message || "لديك إشعار جديد على فينيرا",
      url: url || "/notifications",
    });

    const details = await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payload,
            { TTL: 86400, urgency: "high" }
          );
          return { endpoint: sub.endpoint, ok: true as const };
        } catch (err: unknown) {
          const statusCode =
            typeof err === "object" && err !== null && "statusCode" in err
              ? Number((err as { statusCode?: number }).statusCode)
              : 0;

          const errMessage =
            typeof err === "object" && err !== null && "body" in err
              ? String((err as { body?: unknown }).body)
              : err instanceof Error
              ? err.message
              : "Push send error";

          if (statusCode === 404 || statusCode === 410) {
            await supabaseAdmin.from("push_subscriptions").delete().eq("id", sub.id);
          }

          return { endpoint: sub.endpoint, ok: false as const, statusCode, error: errMessage };
        }
      })
    );

    const sentCount = details.filter((d) => d.ok).length;

    return NextResponse.json({
      success: sentCount > 0,
      sentCount,
      totalSubscriptions: subs.length,
      details,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send push notification" },
      { status: 500 }
    );
  }
}