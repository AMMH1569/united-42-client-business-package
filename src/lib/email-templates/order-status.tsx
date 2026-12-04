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
  status?: string;
  notes?: string | null;
  siteUrl?: string;
}

const GOLD = "#c9a227";
const INK = "#1a1a1e";

const pretty = (s?: string) => (s || "").replace(/_/g, " ");

const Email = ({
  customerName,
  orderNumber = "",
  status = "",
  notes,
  siteUrl = "https://united42.shop",
}: Props) => {
  const link = `${siteUrl}/account/orders`;
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>
        Your UNITED 42 order {orderNumber} is now {pretty(status)}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={logo}>UNITED 42</Text>
          <Heading style={heading}>
            Order {orderNumber} is now {pretty(status)}
          </Heading>
          <Text style={text}>Hi {customerName || "there"},</Text>
          <Text style={text}>
            Your order status has been updated to{" "}
            <strong style={{ color: GOLD }}>{pretty(status)}</strong>.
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
  const props = value;
  return (
    (props["customerName"] === undefined ||
      props["customerName"] === null ||
      typeof props["customerName"] === "string") &&
    (props["orderNumber"] === undefined || typeof props["orderNumber"] === "string") &&
    (props["status"] === undefined || typeof props["status"] === "string") &&
    (props["notes"] === undefined ||
      props["notes"] === null ||
      typeof props["notes"] === "string") &&
    (props["siteUrl"] === undefined || typeof props["siteUrl"] === "string")
  );
}

export const OrderStatusEmail = (props: unknown) => (isProps(props) ? <Email {...props} /> : null);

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
