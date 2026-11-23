import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { corsHeaders } from "../_shared/cors.ts";

interface InquiryBody {
  name: string;
  email: string;
  brand_name: string;
  message: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body: InquiryBody = await req.json();
    const { name, email, brand_name, message } = body;

    if (!name || !email || !brand_name || !message) {
      return new Response(
        JSON.stringify({ error: "Eksik alan" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const notifyEmail = "info@kladogram.com";

    const emailHtml = `
      <h2>Yeni Reklam Başvurusu</h2>
      <p><strong>Ad Soyad:</strong> ${name}</p>
      <p><strong>E-posta:</strong> ${email}</p>
      <p><strong>Marka / Şirket:</strong> ${brand_name}</p>
      <p><strong>Mesaj:</strong></p>
      <p>${message}</p>
    `;

    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Tarım&Finans <noreply@kladogram.com>",
          to: [notifyEmail],
          subject: `Yeni Reklam Başvurusu — ${brand_name}`,
          html: emailHtml,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("Resend error:", errText);
        return new Response(
          JSON.stringify({ error: "E-posta gönderilemedi" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    } else {
      console.log("[advertising-email] No RESEND_API_KEY — logging inquiry:", { name, email, brand_name, message });
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
