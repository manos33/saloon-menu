-- ============================================================================
-- SALOON BEACHBAR — V2 MIGRATION (Public Photo Bucket + Subcategories + Extras)
-- Run this in Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Ensure menu-images Storage bucket is PUBLIC so uploaded photos load on the website
UPDATE storage.buckets SET public = true WHERE id = 'menu-images';

-- 2. Add Category-level Extras (e.g. Main Courses: Add Sauce +2.00)
ALTER TABLE public.menu_categories
  ADD COLUMN IF NOT EXISTS extras JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 3. Add Product-level Subcategory (e.g. Smoothies inside Beverages) and Extras/Flavors
ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS subcategory JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS extras JSONB NOT NULL DEFAULT '[]'::jsonb;
