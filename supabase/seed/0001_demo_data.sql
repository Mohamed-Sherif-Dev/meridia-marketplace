-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Seed 0001: Initial Launch Cities, Destinations & Translations (Idempotent)
-- ============================================================================

-- 1. Launch Cities
insert into public.cities (country_code, slug, name_en, name_ar, latitude, longitude, timezone, is_active) values
  ('SA', 'alula', 'AlUla', 'العلا', 26.608400, 37.923200, 'Asia/Riyadh', true),
  ('AE', 'dubai', 'Dubai', 'دبي', 25.204800, 55.270800, 'Asia/Dubai', true),
  ('IT', 'amalfi', 'Amalfi Coast', 'ساحل أمالفي', 40.634000, 14.602700, 'Europe/Rome', true),
  ('CH', 'zermatt', 'Zermatt', 'زيرمات', 46.020700, 7.749100, 'Europe/Zurich', true),
  ('EG', 'sharm-el-sheikh', 'Sharm El Sheikh', 'شرم الشيخ', 27.915800, 34.329900, 'Africa/Cairo', true)
on conflict (slug) do nothing;

-- 2. Featured Destinations
insert into public.destinations (
  city_id, country_code, slug, hero_image_url, latitude, longitude, is_featured, featured_order, is_active
)
select c.id, c.country_code, c.slug, v.hero_image_url, c.latitude, c.longitude, true, v.featured_order, true
from public.cities c
join (
  values
    ('alula', 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?auto=format&fit=crop&w=1400&q=80', 1),
    ('dubai', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80', 2),
    ('amalfi', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80', 3),
    ('zermatt', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80', 4),
    ('sharm-el-sheikh', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80', 5)
) as v(slug, hero_image_url, featured_order)
  on v.slug = c.slug
on conflict (slug) do nothing;

-- 3. Destination Translations (AR & EN)
insert into public.destination_translations (destination_id, locale, name, tagline, description)
select d.id, t.locale, t.name, t.tagline, t.description
from public.destinations d
join (
  values
    ('alula', 'ar', 'العلا', 'منتجعات صحراوية منحوتة بين الجبال وتراث عريق.', 'اكتشف تاريخ العلا وضيافتها الفاخرة بين الصخور الرملية والسماء الصافية.'),
    ('alula', 'en', 'AlUla', 'Sculpted desert sanctuaries amidst ancient sandstone canyons.', 'Experience heritage, silence, and contemporary desert architecture in AlUla.'),
    ('dubai', 'ar', 'دبي', 'ضيافة استثنائية، يخوت خاصة، وتجارب عصرية.', 'وجهة تجمع بين المنتجعات الشاطئية، التسوق العالمي، وتجارب الصحراء الخاصة.'),
    ('dubai', 'en', 'Dubai', 'Architectural luxury, private yachts, and desert elegance.', 'A global hub uniting waterfront sanctuaries, fine dining, and private desert escapes.'),
    ('amalfi', 'ar', 'ساحل أمالفي', 'إطلالات متوسطية خلابة وفنادق بوتيك ساحلية.', 'رحلات هادئة على منحدرات إيطاليا المطلة على البحر المتوسط.'),
    ('amalfi', 'en', 'Amalfi Coast', 'Cliffside boutique villas overlooking the Tyrrhenian Sea.', 'Slow Mediterranean journeys along Italy''s most celebrated coastline.'),
    ('zermatt', 'ar', 'زيرمات', 'شاليهات جبلية فاخرة وإطلالات مباشرة على جبال الألب.', 'ملاذ جبلي متكامل للاستجمام والتزلج طوال العام.'),
    ('zermatt', 'en', 'Zermatt', 'Alpine chalets and curated mountain escapes all year.', 'Elevated Swiss hospitality beneath the iconic Matterhorn peaks.'),
    ('sharm-el-sheikh', 'ar', 'شرم الشيخ', 'أجنحة شاطئية هادئة بمياه البحر الأحمر الصافية.', 'تجربة بحرية متوازنة تجمع بين الراحة والغوص والمناخ المشمس.'),
    ('sharm-el-sheikh', 'en', 'Sharm El Sheikh', 'Tranquil beachfront suites steps from Red Sea reefs.', 'Crystal waters, curated diving experiences, and year-round coastal sun.')
) as t(slug, locale, name, tagline, description)
  on t.slug = d.slug
on conflict (destination_id, locale) do nothing;

-- 4. Homepage CMS Section Records
insert into public.homepage_sections (section_key, title_en, title_ar, subtitle_en, subtitle_ar, sort_order, is_active) values
  ('hero', 'The world, curated in one seamless journey.', 'العالم بين يديك، مصمم على مقاس رحلتك.', 'Search, compare, and book luxury stays, flights, private vehicles, and curated experiences across verified global providers.', 'ابحث وقارن واحجز الإقامات الفاخرة، الرحلات الجوية، السيارات الخاصة، والتجارب المختارة عبر شبكة مزودين موثوقين.', 1, true),
  ('featured_destinations', 'Featured Destinations', 'الوجهات الأبرز لهذا الموسم', 'Curated Horizons', 'وجهات مختارة', 2, true),
  ('luxury_stays', 'Curated Hotels & Resorts', 'فنادق ومنتجعات استثنائية', 'Signature Stays', 'إقامات مختارة', 3, true)
on conflict (section_key) do nothing;