export interface KbzPayDetails {
  is_active?: boolean | null | undefined;
  merchant_name?: string | null | undefined;
  merchant_id?: string | null | undefined;
  account_name?: string | null | undefined;
  account_number?: string | null | undefined;
  phone_number?: string | null | undefined;
  instructions?: string | null | undefined;
  qr_code_url?: string | null | undefined;
}

export interface BankTransferDetails {
  is_active?: boolean | null | undefined;
  bank_name?: string | null | undefined;
  account_name?: string | null | undefined;
  account_number?: string | null | undefined;
  branch?: string | null | undefined;
  instructions?: string | null | undefined;
}

export interface OwnerPaymentDetails {
  kbz: KbzPayDetails | null;
  bank: BankTransferDetails | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isBankTransferDetails(value: unknown): value is BankTransferDetails {
  if (!isRecord(value)) return false;
  const stringFields = [
    "bank_name",
    "account_name",
    "account_number",
    "branch",
    "instructions",
  ] as const;
  return (
    (value["is_active"] === undefined ||
      value["is_active"] === null ||
      typeof value["is_active"] === "boolean") &&
    stringFields.every(
      (field) =>
        value[field] === undefined || value[field] === null || typeof value[field] === "string",
    )
  );
}

function hasValue(value: string | null | undefined): boolean {
  return Boolean(value?.trim());
}

export function getPaymentMethodMissingFields(
  method: "kbz_pay" | "bank_transfer",
  details: OwnerPaymentDetails | null | undefined,
): string[] {
  const fields: Array<[string, string | null | undefined]> =
    method === "kbz_pay"
      ? [
          ["Merchant name", details?.kbz?.merchant_name],
          ["Merchant ID", details?.kbz?.merchant_id],
          ["Account name", details?.kbz?.account_name],
          ["Account number", details?.kbz?.account_number],
          ["Phone number", details?.kbz?.phone_number],
        ]
      : [
          ["Bank name", details?.bank?.bank_name],
          ["Account name", details?.bank?.account_name],
          ["Account number", details?.bank?.account_number],
          ["Branch", details?.bank?.branch],
        ];

  return fields.filter(([, value]) => !hasValue(value)).map(([label]) => label);
}

export function isPaymentMethodConfigured(
  method: "kbz_pay" | "bank_transfer",
  details: OwnerPaymentDetails | null | undefined,
): boolean {
  if (method === "kbz_pay") {
    const kbz = details?.kbz;
    return kbz?.is_active === true && getPaymentMethodMissingFields(method, details).length === 0;
  }

  const bank = details?.bank;
  return bank?.is_active === true && getPaymentMethodMissingFields(method, details).length === 0;
}
