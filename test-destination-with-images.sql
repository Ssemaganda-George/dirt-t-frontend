-- Step 1: Find your user IDs (run this first)
SELECT id, email, role, status FROM public.profiles ORDER BY created_at DESC LIMIT 10;

-- Step 2: Pick one user_id from above (e.g., your admin user) and run:
-- Replace 'YOUR_USER_ID_HERE' with the actual UUID from step 1
SELECT create_vendor_profile_atomic(
  'YOUR_USER_ID_HERE'::uuid,
  'Test Tour Company',
  'approved'
);

-- Step 3: Verify vendor was created
SELECT id, user_id, business_name, status FROM public.vendors ORDER BY created_at DESC LIMIT 5;

-- Step 4: Now use that vendor.id to insert the test destination
-- Replace 'VENDOR_ID_FROM_STEP_3' with the actual vendor UUID
INSERT INTO public.services (
  vendor_id,
  category_id,
  title,
  description,
  price,
  currency,
  images,
  location,
  duration_days,
  max_capacity,
  amenities,
  status,
  tour_style,
  group_type,
  accommodation_standard,
  park_fees_included,
  created_at,
  updated_at
) VALUES (
  'VENDOR_ID_FROM_STEP_3'::uuid,
  'cat_tour_packages',
  'Gorilla Trekking Adventure - Bwindi Impenetrable',
  'Experience the thrill of tracking mountain gorillas in their natural habitat in Bwindi Impenetrable National Park. This 3-day adventure includes guided treks, park fees, and accommodation.',
  1200,
  'USD',
  ARRAY[
    'https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?w=800',
    'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800'
  ],
  'Bwindi Impenetrable National Park, Uganda',
  3,
  8,
  ARRAY['park_fees', 'guide', 'accommodation', 'meals', 'transport'],
  'approved',
  'gorilla_chimp',
  'small_group',
  'midrange',
  true,
  now(),
  now()
) RETURNING id, title, images;