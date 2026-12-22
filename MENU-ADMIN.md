# Saloon Menu Studio

The Netlify configuration builds and publishes only `dist`. Preview tooling and backup files stay out of the website. The guest menu is `index.html`. The hosted menu redirects staff to [the combined dashboard](https://saloonbeachbar.com/admin/). The standalone demo uses `admin.html`. Both use the same Supabase project. Use HTTPS for the hosted site. A local demo is available without a Supabase account.

## Dashboard upgrade

The combined website has six sections. Dashboard shows today’s bookings, sold-out items and active offers. Reservations contains the calendar, capacity settings and booking editor. Menu includes live availability and pairings. Discover controls promotions and events. Settings includes Design, Wording, Languages and Staff access. Collections includes History and staff activity.

For an existing combined installation with menu and reservations already set up, run the website repository’s `supabase/upgrade-admin.sql` once before deployment. See its FORM-SETUP.md for earlier or fresh installations. For a standalone menu project without reservations, apply `supabase_admin_v9.sql` after V7. The optional V8 catalog update is independent. Back up the project first. Deploy both sites so the guest menu and its preview use matching files. Check the saved seasonal badge, announcements and sound settings before release, since the guest page now honors them.

In **Settings → Languages**, open **Missing translations** to filter gaps and jump to their editor. Publishing lists product and price changes and checks promo links. Removing a destination hides and unlinks its promo cards.

## Upgrade an existing V3 project

1. Back up the database, storage objects and current site. Check that the project in `admin.html` and `cms-loader.js` matches your Supabase dashboard. Only the public browser key belongs in these files.
2. Pause edits in the old admin. Confirm that `public.menu_subcategories` and `public.menu_items.subcategory_id` exist and that the V3 products, languages and settings are populated. On an existing V3 project, run `supabase_studio_v4.sql`, `supabase_catalog_v5.sql`, `supabase_service_v6.sql` and `supabase_analytics_v7.sql` in that order in the Supabase SQL Editor as the database administrator. The earlier setup and conversion scripts are for older installations.
3. V4 imports the existing menu once into a collection named Winter, makes it live and keeps a copy in History. It leaves the old tables in place and revokes ordinary client writes to them. Future changes use `saloon.collections`. Editing the V3 tables will no longer update the V4 menu. The upgrade replaces the supplied upload policies for `menu-images`. Check for additional custom storage policies that might independently permit writes.
4. In Supabase **Authentication → Users**, create or locate each staff member's individual account. Set up email and password sign-in in Supabase. Copy the first owner's user UUID, replace the placeholder below and run this command in the SQL Editor.

```sql
insert into saloon.staff (user_id, role)
values ('REPLACE_WITH_OWNER_UUID'::uuid, 'owner')
on conflict (user_id) do update set role = excluded.role;
```

5. Run `npm run build` and deploy the contents of `dist` to the existing site. On Netlify, set the build command to `npm run build` and publish directory to `dist`. Keep the menu at the current QR destination. Keep the source folder, SQL, tests and local demo server private.
6. Sign in at the combined dashboard as the owner. In **Settings → Staff access**, paste the other person's Supabase Auth UUID and select **Colleague**. An Auth account alone has no staff permissions. Removing access leaves the Auth identity in Supabase. Owners can manage other staff, including other owners. Check the UUID before assigning a role.
7. Verify the public menu and prices from a separate guest browser. Verify sign-in with each role and a photo upload on a staging project. To test a draft, change a price, preview it, check the unchanged public price and undo the edit. Test availability on a staging menu before service.

If the migration fails, inspect the SQL error before deploying. It runs in a transaction. Preserve the previous site and backup together. A rollback to V3 needs the original grants and storage policies as well as a plan for any changes made since the import.

## Drink catalog update for V4 installations

If V4 is already installed, back up your project, pause editing and run `supabase_catalog_v5.sql` once. The update works on collection drafts only. It uses the original category IDs in the URL (d1, d4 and d6) and matches the original product names. It groups known spirits and smoothies and keeps existing product assignments. It enables Cocktails in the draft and adds missing illustrated signature drinks at their original prices. The remaining unassigned cocktails, including spritzes and mocktails, go under Classics. Check for renamed or previously reassigned products, existing custom groups, seasonal availability and prices. Review each collection before publishing. The update leaves published versions and history untouched. Restoring an older publication can return the earlier layout.

Choose **Guest layout** when editing a subcategory. Signature cocktail products have editable artwork, flavour labels, photos, ingredients and prices. The original Coffee category (d5) mirrors the Vescovi card on Discover. Change its visibility under **Discover → Coffee story** using the eye icon. The compact guest header shows SALOON, a language picker and Discover, Food and Drinks. The secondary brand lines, seasonal badge, announcement strip, sound, theme and snow buttons and repeated category titles are hidden. Their saved settings remain available.

## Wine profiles and promotion counts

After V5, run `supabase_service_v6.sql` once. It imports known wine details into matching drafts and updates the analytics function. Review prices and notes before publishing. Discover uses the existing collection document and needs no additional database tables.

## Discover

Open **Discover** to manage the guest landing page. Select a row to edit its content. **All sections** returns to the list from an offer, event or combo. The toolbar **Preview** opens Discover directly and skips the welcome screen and tour for this preview only.

Drag a grip to reorder sections, or focus it and use the arrow keys. Use the eye to hide or restore a section. Order and visibility changes save to the collection draft. **Edit tab name** also contains the page title and subtitle, which the guest layout hides.

Open **Settings → Wording** and choose **Discover page** to review translations together. **Settings → Languages** and **Settings → Design** apply to the entire collection. Dialogs have their own Save and Cancel actions.

- Edit promotions, upcoming events and combo cards in the selected panel. Use **Edit wording** for their translated headings.
- Choose the chef’s featured products and manual destinations. Link quiz recommendations to menu products, or use the manual result text. Search the longer forms by wording or translation.
- Edit the coffee story, logo and wordmark, hookah link and logo, Spotify playlist, Polaroid prices, information headings and monthly sunset times.
- Select a date and products for **Today’s specials**. While an item has an active discount it appears only under **Happy Hour** on Discover. It can return to specials when the offer ends.
- Set a percentage, euro reduction or fixed price. Group offers automatically follow the category or subcategory. Guests see one link per group and offer, with individual prices inside the menu. A more generous individual deal can still appear separately. Check the size selector, especially for glasses and bottles. Fixed prices default to the first option. Only positive reductions apply and the lowest price wins.
- Hiding the Happy Hour list leaves menu discounts active. To stop discounts, turn off **Enable Happy Hour pricing**. Schedules use Athens time. Overnight promotions follow the weekday they start.

## Day-to-day editing

The right-hand phone uses the actual guest template, with analytics and the welcome sequence disabled. Choose **Edit** to select a product, price, photo, pairing, Discover section or editable text. Use **Browse** for normal guest navigation. Select **Before** to see this collection’s most recent publication and **After** to return to the draft. The phone can expand, switch language and toggle dark mode. On narrow screens use the floating **Visual editor** button or the preview button in an editor. The toolbar preview still supports device sizes, rotation and the welcome flow.

Drop a photo onto a product, event or combo in Edit mode to upload a replacement. Uploads go to the public menu-images bucket immediately. Save the dialog to use the image in the draft. Cancel keeps the menu unchanged but leaves an uploaded file in storage.

When editing an offer the phone simulates the selected offer alone as active now. Its actual dates, days and times are saved when you confirm. After saving, the phone displays the actual schedule again.

Start on **Dashboard** for the selected collection, its draft status, active offers and upcoming events. Select **Edit menu** to change categories, products or prices. **Analytics** opens guest activity on demand. **Update live availability** always opens the live collection. Use the search field to find a product, category, setting or sentence. Press Enter to open the first result or use the arrow keys to select another result.

On phones, choose a category in **Menu** or tap **Organize** for the full category tree and drag handles. In the product editor, **Product** has the price, text, photo and category. **Options** includes sizes, extras, labels, profiles and allergens. **Availability** includes visibility, stock and serving hours.

Guests can choose **Compact** beside search to hide photos and descriptions until they expand a product. **Standard** restores the full cards. The choice is saved on the device. Guests can start the optional tour from the welcome screen.

The guest menu and draft editor recognize the original imported placeholder prices on Mythos Draught (€4.50 and €5.50) and house wine (€4, €9 and €15). These corrections apply when the files load and are included in the next saved draft. Changed prices or customized labels on those imports are left alone. Check your actual selling prices before publication.

- **Menu & Categories** groups products under their categories and subcategories. Tap a price to edit it, including individual sizes. Enter or leaving the field saves to the draft. Escape cancels. Select multiple products for price adjustments, hidden copies or moves.
- **Moving white wines** starts with opening the parent Wine list. Add White wines, then select the wines in the parent view. Drag a selected grip into the empty White wines box or use the destination selector. Grips also support the arrow keys to reorder. Empty groups stay visible in the editor.
- Use **Discover → Combos & offers** for promotional cards and **Menu → Pairings** for product recommendations. Select the dish and its suggested product, then add the pairing. Use **Why they pair** or **Edit pairing** to explain the match in each language. Tapping the pairing opens a sheet with the current photo, description and available price options. Add the reverse pairing separately if desired. Open **Cocktail quiz** or **Pairing quiz** in Discover, then select **Save to draft** to keep changes to questions and recommendations. Linked products follow the current menu and availability.
- In **Discover → Upcoming**, choose **Add event**, a style and a title. Select **Date only** or enter a start time. Add an optional photo, description, announcement date and end time. Use Athens dates and times, including the next day's date for an overnight event. Save and publish. Guests see announced events until the end time, or until midnight after the start date if the end is blank. The section hides when empty. Use Edit to change, hide or delete an event. A duplicated collection inherits the draft events, so check the dates before publication.
- Product editing supports daily serving hours in Athens time, including overnight windows. Leave both times empty for all day. Dietary filters and allergen declarations depend on the information you enter. Review them with the kitchen before publication.
- **Settings → Wording** controls wording and manual translations. **Settings → Languages** controls display order, flags and visibility. Missing translations fall back to existing copy. Automatic translation is excluded.
- **Settings → Design** controls colors, fonts, shared media, guest features and announcements. Edit highlights and sunset times in **Discover**. Choose each subcategory’s layout in **Menu**. Default values and reset buttons use the deployed template. **Settings → General** includes contact links, menu sections, seasonal effects and analytics. The template retains the existing two main modes, highlight slots, card designs and quiz matching logic.
- **Preview** opens the guest page in an isolated frame. It includes unsaved sentence, appearance and settings edits. Save an open dialog first. Frame dimensions are CSS pixels. Zoom fits the screen and rotation swaps the dimensions. A physical phone can have different browser chrome, font settings and cutouts.

## Drafts, publication and stock

- Owners share one saved draft per collection. Design, general settings and wording save automatically after a short pause. Check the toolbar save status, and select Retry after a failed save. A dialog such as a product or promotion previews changes while you type. Use its Save action to commit the edit or Cancel to discard it. Inline price and name changes, moves and visibility switches save directly to the draft. Publication shows the affected areas and accepts a version note. Publishing the active collection updates guests. Publishing an inactive collection prepares it for activation.
- Undo and redo retain up to 30 ordinary edits in the current editing session. Reloading, switching collections, publishing or refreshing after a live stock edit can clear the stack. **Collections → History** retains published versions in Supabase. Restoring replaces the draft only and retains current published stock for matching product IDs. Check availability, pricing and links before republishing an older version. Images referenced by previous versions must remain in storage.
- **Menu → Live availability** is the immediate exception to draft editing. Owners and colleagues can mark a live product sold out or available. This updates the active published menu and the corresponding draft product. Colleagues have no authoring, publishing, staff, upload or analytics permissions. Concurrent changes increment a revision so stale saves are rejected. Reload and reapply pending edits after a conflict.
- Guest pages check for updates every 30 seconds while visible and on reconnect or return to the page. A stored menu may show older prices or availability while offline. A first visit without data offers a retry. The published document includes hidden products and public guest settings. Keep secrets out of the menu. Uploaded assets in the public bucket are accessible by URL even before publication.

## Seasons

Use **Collections → Duplicate** on Winter to start Summer with a copy of the current draft. Alternatively start empty with the same design and languages. Update seasonal copy, highlight and quiz links, snow, badges, products, hours and prices. Changing a collection name alone leaves customer text unchanged. Preview and publish Summer, then choose **Activate published menu** or **Schedule** in Athens time. A scheduled switch uses the latest published version of that collection. Review any other pending schedules. The previous season stays stored. Activate Winter to switch back with the same QR code.

## Design and recommendations

- Under **Settings → Design**, pick Saloon Sunset, Bohemian Sand, Aegean Dusk or Saloon Signature to fill the light and dark colors. Use Preview to check both. Save the draft, then publish when ready.
- Under **Menu → Edit product**, check **Saloon Favourite** for a house recommendation. Under **Menu → Pairings**, set a pairing, a suggested serving size where available and a short reason in each language. Check prices and availability in Preview.
- Guests can tap the heart on a product to save it on that browser for the selected menu. The heart counter opens the list. Tap the heart again or remove the item from the list to forget it. Clearing browser storage also clears the list.

## Analytics

After V6, `supabase_analytics_v7.sql` adds anonymous counters for saves and exact product searches. If the previous full V7 migration is already installed, you have these counters and can skip this step. The menu admin does not read or change private records from that version. Leave them in place if you plan to use the previous version again.

Counts start off. Enable **Collect anonymous usage counts** in Settings → General, save and publish the collection. Open **Dashboard → Analytics** as an owner. Optional QR links can end in `?area=beach`, `?area=bar` or `?area=restaurant`. Other visits are grouped as direct.

A product view requires at least half the card in view for two seconds and counts once per page load per collection. Search counts use a fixed list of topics or “other”. The analytics summary identifies a searched product only on a unique exact name match. Saves count heart actions once per product per page load, even if a guest later removes the item. The app sends aggregate event labels without raw queries or visitor identifiers. Sessions use browser tab storage. The dashboard also tracks category visits, language, visible minutes, quiz starts and finishes. Preview and Do Not Track requests are excluded by the client. Counts are approximate, can be influenced by repeat visits and public requests, and do not measure orders. Review hosting logs, retention and your privacy notice before enabling collection.

## Local verification

From the project directory with Node.js 22 or newer and npm installed, run the following commands.

```sh
npm ci
npm test
npm run build
npm run demo
```

The demo uses the repository's original sample menu in disposable local PostgreSQL. The preview uses the imported menu without artificial traffic or extra promotions. For a second instance use `npm run demo -- --v7` on port 8280. Use `npm run phone -- --v7` to share that instance’s guest menu over your private Wi-Fi. It simulates Auth and does not handle passwords or storage uploads. Changes reset on server restart. These role shortcuts exist only in the demo server.

- [Owner](http://127.0.0.1:8278/admin.html)
- [Colleague](http://127.0.0.1:8278/admin.html?colleague)
- [Login design](http://127.0.0.1:8278/admin.html?login)
- [Customer menu](http://127.0.0.1:8278/)

The automated tests use jsdom and PGlite. They exercise the SQL migrations locally with stand-ins for Supabase Auth and Storage. They do not authenticate against the hosted project.
