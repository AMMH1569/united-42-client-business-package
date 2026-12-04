# Plan - Implement Privacy Policy and Terms of Service

This plan implements the Privacy Policy and Terms of Service pages and links them from the footer.

## User Request

- Change Hero text verbatim.
- Include Privacy Policy and Terms of Service pages.
- Link them from the footer FAQ section (and other relevant links).

## Proposed Changes

### 1. Verification

- The Hero text is already updated but I will ensure it matches the exact latest request.
- The footer currently points to `/about` for FAQ, Privacy Policy, and Terms of Service.

### 2. Frontend Changes

- Create `src/routes/privacy-policy.tsx`.
- Create `src/routes/terms-of-service.tsx`.
- Create `src/routes/faq.tsx`.
- Update `src/components/layout/Footer.tsx` to link to these new routes.

### 3. Hero Text Update

- Update `src/components/home/Hero.tsx` to match the latest verbatim text request precisely.

## Technical Details

- Using standard TanStack Route definitions for the new pages.
- Editorial styling consistent with the existing dark theme.
- Verbatim text replacement in the Hero component to satisfy the "literal display text" requirement.

## Constraints & Considerations

- Do not make any visual modifications other than adding the required content.
- Ensure the instruction text is written verbatim in the Hero component.
