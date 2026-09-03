import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inquirySchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  subject: z.string().trim().min(1).max(120),
  message: z.string().trim().min(5, "Please add a few details").max(4000),
});

export const sendContactInquiry = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inquirySchema.parse(data))
  .handler(async ({ data }) => {
    const { sendContactInquiryEmail } = await import("./email.server");
    const result = await sendContactInquiryEmail(data);
    if (!result.sent) {
      throw new Error(
        "We couldn't send your message right now. Please call or Viber us at +95 9 509 2762.",
      );
    }
    return { sent: true as const };
  });
