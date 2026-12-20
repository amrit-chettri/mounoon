# Mounoon — Design

## Visual system
Use warm white and soft stone neutrals throughout the web experience, with charcoal navigation and a restrained coral accent (`#e86a33`). Use a warm paper canvas (`#f8f5f0`), white surfaces, charcoal ink (`#202936`), slate secondary text (`#68717e`), and clear warm borders (`#e6dfd5`). Keep the existing restaurant staff sign-in page unchanged. Burgundy/red is reserved for errors and destructive actions. Green, amber, and red status indicators remain recognizable and include text.

Use restrained, low-contrast shadows and lightly tinted fields. Use visible borders, high-contrast text, and a coral keyboard focus outline; affordances must not depend on shadows alone. The staff workspace has a charcoal navigation rail, a warm-white content surface, clear active navigation, and consistently organized cards. Print bills on flat white with no decorative shadows.

## Typography
Self-hosted Inter Variable, with a system fallback. 400 for descriptions, 550–600 for controls and labels, 650–750 for headings and totals. Large headings use tighter tracking; money remains tabular.

## Layout
- Public: warm, photo-led homepage with a responsive ordering guide, signature dish photography without prices or add-to-cart controls, and clear restaurant contact; raised menu sections and checkout cards.
- Customer menu: use food photography for Starters, Mains, and Desserts; selecting a category displays its live items, while Drinks remain hidden. Preserve availability, pricing, and cart controls across screen sizes.
- Staff: charcoal, icon-led sidebar on desktop with collapsible mobile navigation. Group metrics, forms and data in reusable surfaces.
- Platform: separate owner sign-in/setup and authenticator steps, a high-contrast console header, and a recessed navigation rail. Keep All restaurants first and Account settings separate.
- Shared sign-in screens: raised cards, inset fields, clear primary action. Honor reduced motion.
- Restaurant staff sign-in and signup: use the Mounoon split hero and raised account card on desktop. On narrow screens, prioritize the form, stack registration fields and recovery questions, and keep header and controls within the viewport.

## Behavioral invariants
This redesign is frontend-only. Keep URLs, role gates, MFA, data, prices, cart/checkout behavior, billing/payment review, and printable receipts intact. Keep responsive layouts and meaningful table availability colors.
## Dine-in payment QR
Use the established warm-neutral card and coral button patterns. Restaurants manage their own QR in the owner workspace below Sales reports. The customer confirmation card offers a return to menu and an explicit finalization action; only the finalized bill displays payment instructions. Payment stays manual and is not part of the platform subscription workflow.

## Customer menu QR
Place the owner-only QR action beside the existing Customer menu link. Use the dashboard dialog and buttons around the preview, but keep the downloaded QR itself plain black on white with a full quiet zone and no logo, text or watermark.

## Image attribution
- Dal Bhat category and thali photo, “Nepali dal-bhat-tarkari,” by Subhashish Panigrahi: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [source image](https://commons.wikimedia.org/wiki/File:Nepali_dal-bhat-tarkari.jpg).
- Desserts category photo, “Diwali greetings shot with Gulab Jamun and Milk Cake,” by Sayantan Sarkar: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [source image](https://commons.wikimedia.org/wiki/File:Diwali_greetings_shot_with_Gulab_Jamun_and_Milk_Cake.jpg).
