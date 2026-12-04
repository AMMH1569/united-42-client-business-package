import * as React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

interface Props {
  customerName?: string | null;
  orderNumber?: string;
  confirmed?: boolean;
  notes?: string | null;
  siteUrl?: string;
}

const GOLD = "#c9a227";
const INK = "#1a1a1e";

const Email = ({
  customerName,
  orderNumber = "",
  confirmed = false,
  notes,
  siteUrl = "https://united42.shop",
}: Props) => {
  const link = `${siteUrl}/account/orders`;
  const title = confirmed
    ? `Payment confirmed for order ${orderNumber}`
    : `Payment could not be verified for order ${orderNumber}`;
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{title}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={logo}>UNITED 42</Text>
          <Heading style={heading}>{title}</Heading>
          <Text style={text}>Hi {customerName || "there"},</Text>
          <Text style={text}>
            {confirmed
              ? "Your payment has been verified. We are now preparing your order for delivery."
              : "We were unable to verify the payment for this order. Please contact us or submit a valid payment proof."}
          </Text>
          {notes ? <Text style={note}>Note: {notes}</Text> : null}
          <Button href={link} style={button}>
            View your orders
          </Button>
          <Hr style={hr} />
          <Text style={footer}>UNITED 42 — united42.shop</Text>
        </Container>
      </Body>
    </Html>
  );
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isProps(value: unknown): value is Props {
  if (!isRecord(value)) return false;
  return (
    (value["customerName"] === undefined ||
      value["customerName"] === null ||
      typeof value["customerName"] === "string") &&
    (value["orderNumber"] === undefined || typeof value["orderNumber"] === "string") &&
    (value["confirmed"] === undefined || typeof value["confirmed"] === "boolean") &&
    (value["notes"] === undefined ||
      value["notes"] === null ||
      typeof value["notes"] === "string") &&
    (value["siteUrl"] === undefined || typeof value["siteUrl"] === "string")
  );
}

export const PaymentResultEmail = (props: unknown) =>
  isProps(props) ? <Email {...props} /> : null;

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, Helvetica, sans-serif" };
const container = { padding: "32px 25px", maxWidth: "600px" };
const logo = { fontSize: "20px", letterSpacing: "4px", color: GOLD, fontWeight: "bold" as const };
const heading = { fontSize: "22px", color: INK, margin: "24px 0 16px" };
const text = { fontSize: "14px", color: INK, lineHeight: "1.6" };
const note = { fontSize: "13px", color: "#5b5952" };
const button = {
  display: "inline-block",
  backgroundColor: GOLD,
  color: "#ffffff",
  padding: "12px 20px",
  borderRadius: "4px",
  textDecoration: "none",
  fontWeight: "bold" as const,
  fontSize: "14px",
};
const hr = { borderColor: "#e6e2d8", margin: "32px 0 16px" };
const footer = { fontSize: "12px", color: "#8a8a90" };
