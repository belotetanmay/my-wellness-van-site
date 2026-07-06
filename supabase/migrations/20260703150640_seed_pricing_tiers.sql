/*
# Seed Pricing Tiers

## Overview
Seeds the pricing_tiers table with the 3 session durations × 4 times of day = 12 tiers.
Prices match the existing UI: 15min=₹299, 30min=₹499, 45min=₹699 base.
Cluster prices are 85% of (base × time multiplier).

## Multipliers
- Morning: 1.0
- Afternoon: 1.25
- Evening: 1.5
- Night: 1.15

## Notes
- No mock bookings, reviews, or ratings are seeded
- Admin can update these prices without a redeploy
*/

INSERT INTO pricing_tiers (tier_name, duration_minutes, time_of_day, base_price, cluster_price, features)
VALUES
  ('Quick-Burst Reset', 15, 'morning', 299, 254, ARRAY['Zero-gravity massage chair','Aromatherapy starter pod','Standard chromotherapy lighting','IoT smart-access check-in']),
  ('Quick-Burst Reset', 15, 'afternoon', 374, 318, ARRAY['Zero-gravity massage chair','Aromatherapy starter pod','Standard chromotherapy lighting','IoT smart-access check-in']),
  ('Quick-Burst Reset', 15, 'evening', 449, 382, ARRAY['Zero-gravity massage chair','Aromatherapy starter pod','Standard chromotherapy lighting','IoT smart-access check-in']),
  ('Quick-Burst Reset', 15, 'night', 344, 292, ARRAY['Zero-gravity massage chair','Aromatherapy starter pod','Standard chromotherapy lighting','IoT smart-access check-in']),
  ('Deep Sensory Reset', 30, 'morning', 499, 424, ARRAY['Personalized aromatherapy (3 scents)','Custom haptic massage chair configurations','Full chromotherapy palette','Spatial audio soundscape selection','Climate-controlled acoustic isolation']),
  ('Deep Sensory Reset', 30, 'afternoon', 624, 530, ARRAY['Personalized aromatherapy (3 scents)','Custom haptic massage chair configurations','Full chromotherapy palette','Spatial audio soundscape selection','Climate-controlled acoustic isolation']),
  ('Deep Sensory Reset', 30, 'evening', 749, 637, ARRAY['Personalized aromatherapy (3 scents)','Custom haptic massage chair configurations','Full chromotherapy palette','Spatial audio soundscape selection','Climate-controlled acoustic isolation']),
  ('Deep Sensory Reset', 30, 'night', 574, 488, ARRAY['Personalized aromatherapy (3 scents)','Custom haptic massage chair configurations','Full chromotherapy palette','Spatial audio soundscape selection','Climate-controlled acoustic isolation']),
  ('Total Immersion Reset', 45, 'morning', 699, 594, ARRAY['Everything in Deep Sensory, plus:','Guided decompression narration','Extended chromotherapy session','Premium essential oil blend','Post-session wellness report']),
  ('Total Immersion Reset', 45, 'afternoon', 874, 743, ARRAY['Everything in Deep Sensory, plus:','Guided decompression narration','Extended chromotherapy session','Premium essential oil blend','Post-session wellness report']),
  ('Total Immersion Reset', 45, 'evening', 1049, 892, ARRAY['Everything in Deep Sensory, plus:','Guided decompression narration','Extended chromotherapy session','Premium essential oil blend','Post-session wellness report']),
  ('Total Immersion Reset', 45, 'night', 804, 683, ARRAY['Everything in Deep Sensory, plus:','Guided decompression narration','Extended chromotherapy session','Premium essential oil blend','Post-session wellness report'])
ON CONFLICT DO NOTHING;
