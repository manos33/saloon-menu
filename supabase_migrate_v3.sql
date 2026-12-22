-- ============================================================================
-- SALOON BEACHBAR — V3 MIGRATION
-- Hierarchy: Category (= Tab) -> Subcategory (= Section inside Tab) -> Product
-- Run this in Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Create menu_subcategories table
CREATE TABLE IF NOT EXISTS public.menu_subcategories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.menu_categories(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'fa-utensils',
  name JSONB NOT NULL DEFAULT '{}'::jsonb,
  extras JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(category_id, slug)
);

ALTER TABLE public.menu_subcategories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read menu_subcategories" ON public.menu_subcategories;
CREATE POLICY "Public read menu_subcategories" ON public.menu_subcategories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth insert menu_subcategories" ON public.menu_subcategories;
CREATE POLICY "Auth insert menu_subcategories" ON public.menu_subcategories FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Auth update menu_subcategories" ON public.menu_subcategories;
CREATE POLICY "Auth update menu_subcategories" ON public.menu_subcategories FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Auth delete menu_subcategories" ON public.menu_subcategories;
CREATE POLICY "Auth delete menu_subcategories" ON public.menu_subcategories FOR DELETE TO authenticated USING (true);

-- 2. Add subcategory_id to menu_items
ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS subcategory_id UUID REFERENCES public.menu_subcategories(id) ON DELETE SET NULL;

-- 3. Ensure menu-images bucket is public
UPDATE storage.buckets SET public = true WHERE id = 'menu-images';

-- 4. Migrate existing 8 Food categories into 1 "Menu" Category (s_temp) + 8 Subcategories
--    and migrate 3 Wine categories into 1 "Wine List" Category (d2) + 3 Subcategories
DO $$
DECLARE
  food_tab_id UUID;
  wine_tab_id UUID;
  old_cat RECORD;
  new_sub_id UUID;
BEGIN
  -- Ensure Food "Menu" tab exists
  INSERT INTO public.menu_categories (slug, mode, icon, name, is_visible, sort_order)
  VALUES ('s_temp', 'food', 'fa-utensils', '{"el":"Μενού","en":"Menu","de":"Menü","fr":"Menu","it":"Menu"}'::jsonb, true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO food_tab_id;

  FOR old_cat IN
    SELECT * FROM public.menu_categories
    WHERE mode = 'food' AND slug <> 's_temp'
    ORDER BY sort_order
  LOOP
    INSERT INTO public.menu_subcategories (category_id, slug, icon, name, extras, is_visible, sort_order)
    VALUES (food_tab_id, old_cat.slug, old_cat.icon, old_cat.name, COALESCE(old_cat.extras, '[]'::jsonb), old_cat.is_visible, old_cat.sort_order)
    ON CONFLICT (category_id, slug) DO UPDATE SET name = EXCLUDED.name
    RETURNING id INTO new_sub_id;

    UPDATE public.menu_items
    SET category_id = food_tab_id, subcategory_id = new_sub_id
    WHERE category_id = old_cat.id;

    DELETE FROM public.menu_categories WHERE id = old_cat.id;
  END LOOP;

  -- Ensure Drinks "Wine List" tab (d2) exists
  INSERT INTO public.menu_categories (slug, mode, icon, name, is_visible, sort_order)
  VALUES ('d2', 'drinks', 'fa-wine-bottle', '{"el":"Λίστα Κρασιών","en":"Wine List","de":"Weinkarte","fr":"Carte des Vins","it":"Carta dei Vini"}'::jsonb, true, 2)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO wine_tab_id;

  FOR old_cat IN
    SELECT * FROM public.menu_categories
    WHERE slug IN ('d2-white', 'd2-rose', 'd2-red')
    ORDER BY sort_order
  LOOP
    INSERT INTO public.menu_subcategories (category_id, slug, icon, name, extras, is_visible, sort_order)
    VALUES (wine_tab_id, old_cat.slug, old_cat.icon, old_cat.name, COALESCE(old_cat.extras, '[]'::jsonb), old_cat.is_visible, old_cat.sort_order)
    ON CONFLICT (category_id, slug) DO UPDATE SET name = EXCLUDED.name
    RETURNING id INTO new_sub_id;

    UPDATE public.menu_items
    SET category_id = wine_tab_id, subcategory_id = new_sub_id
    WHERE category_id = old_cat.id;

    DELETE FROM public.menu_categories WHERE id = old_cat.id;
  END LOOP;
END $$;
