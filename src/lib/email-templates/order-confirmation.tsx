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
  Row,
  Column,
  Text,
} from "@react-email/components";

interface OrderItem {
  product_name?: string;
  quantity?: number;
  total_price_mmk?: number;
}

interface Props {
  customerName?: string | null;
  orderNumber?: string;
  orderId?: string;
  totalMmk?: number;
  paymentMethod?: string;
  items?: OrderItem[];
  siteUrl?: string;
}

const GOLD = "#c9a227";
const INK = "#1a1a1e";

const Email = ({
  customerName,
  orderNumber = "",
  orderId = "",
  totalMmk = 0,
  paymentMethod = "",
  items = [],
  siteUrl = "https://united42.shop",
}: Props) => {
  const link = `${siteUrl}/checkout/success/${orderId}`;
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Your UNITED 42 order {orderNumber} has been received</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={logo}>UNITED 42</Text>
          <Heading style={heading}>Order {orderNumber} received</Heading>
          <Text style={text}>Hi {customerName || "there"},</Text>
          <Text style={text}>
            Thank you for your order with UNITED 42. We have received it and it is awaiting payment
            verification.
          </Text>
          {items.length > 0 && (
            <Container style={tableWrap}>
              {items.map((i, idx) => (
                <Row key={idx} style={tableRow}>
                  <Column>
                    <Text style={text}>
                      {i.product_name} × {i.quantity}
                    </Text>
                  </Column>
                  <Column align="right">
                    <Text style={text}>
                      {Math.round(Number(i.total_price_mmk || 0)).toLocaleString()} MMK
                    </Text>
                  </Column>
                </Row>
              ))}
            </Container>
          )}
          <Text style={total}>Total: {Math.round(Number(totalMmk)).toLocaleString()} MMK</Text>
          <Text style={text}>Payment method: {paymentMethod}</Text>
          <Button href={link} style={button}>
            View your order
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

function isOrderItem(value: unknown): value is OrderItem {
  if (!isRecord(value)) return false;
  return (
    (value["product_name"] === undefined || typeof value["product_name"] === "string") &&
    (value["quantity"] === undefined || typeof value["quantity"] === "number") &&
    (value["total_price_mmk"] === undefined || typeof value["total_price_mmk"] === "number")
  );
}

function isProps(value: unknown): value is Props {
  if (!isRecord(value)) return false;
  const items = value["items"];
  return (
    (value["customerName"] === undefined ||
      value["customerName"] === null ||
      typeof value["customerName"] === "string") &&
    (value["orderNumber"] === undefined || typeof value["orderNumber"] === "string") &&
    (value["orderId"] === undefined || typeof value["orderId"] === "string") &&
    (value["totalMmk"] === undefined || typeof value["totalMmk"] === "number") &&
    (value["paymentMethod"] === undefined || typeof value["paymentMethod"] === "string") &&
    (items === undefined || (Array.isArray(items) && items.every(isOrderItem))) &&
    (value["siteUrl"] === undefined || typeof value["siteUrl"] === "string")
  );
}

export const OrderConfirmationEmail = (props: unknown) =>
  isProps(props) ? <Email {...props} /> : null;

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, Helvetica, sans-serif" };
const container = { padding: "32px 25px", maxWidth: "600px" };
const logo = { fontSize: "20px", letterSpacing: "4px", color: GOLD, fontWeight: "bold" as const };
const heading = { fontSize: "22px", color: INK, margin: "24px 0 16px" };
const text = { fontSize: "14px", color: INK, lineHeight: "1.6" };
const tableWrap = { margin: "16px 0" };
const tableRow = { padding: "8px 0" };
const total = { fontSize: "15px", color: INK, fontWeight: "bold" as const };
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
