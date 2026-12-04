DO $$
DECLARE
  canonical_wines_id uuid;
  duplicate_wines_id uuid;
  tequila_id uuid;
  other_spirits_id uuid;
  clase_category_ids uuid[];
  clase_brand_id uuid;
BEGIN
  SELECT id INTO canonical_wines_id
  FROM public.categories
  WHERE slug = 'wines-and-champagnes'
  LIMIT 1;

  SELECT id INTO duplicate_wines_id
  FROM public.categories
  WHERE slug = 'wines-champagnes'
  LIMIT 1;

  IF canonical_wines_id IS NULL AND duplicate_wines_id IS NOT NULL THEN
    UPDATE public.categories
    SET slug = 'wines-and-champagnes'
    WHERE id = duplicate_wines_id;
    canonical_wines_id := duplicate_wines_id;
    duplicate_wines_id := NULL;
  END IF;

  IF canonical_wines_id IS NOT NULL AND duplicate_wines_id IS NOT NULL THEN
    UPDATE public.products
    SET category_id = canonical_wines_id
    WHERE category_id = duplicate_wines_id;

    DELETE FROM public.promotion_categories AS old_link
    WHERE old_link.category_id = duplicate_wines_id
      AND EXISTS (
        SELECT 1
        FROM public.promotion_categories AS kept_link
        WHERE kept_link.category_id = canonical_wines_id
          AND kept_link.promotion_id = old_link.promotion_id
      );

    UPDATE public.promotion_categories
    SET category_id = canonical_wines_id
    WHERE category_id = duplicate_wines_id;

    DELETE FROM public.categories WHERE id = duplicate_wines_id;
  END IF;

  SELECT id INTO tequila_id FROM public.categories WHERE slug = 'tequila' LIMIT 1;
  SELECT id INTO other_spirits_id FROM public.categories WHERE slug = 'spirits-others' LIMIT 1;

  IF tequila_id IS NULL OR other_spirits_id IS NULL THEN
    RAISE EXCEPTION 'Catalog correction requires existing Tequila and Other Spirits categories';
  END IF;

  SELECT array_agg(id) INTO clase_category_ids
  FROM public.categories
  WHERE lower(name) IN ('clase azul', 'class azul', 'classic azul')
     OR lower(slug) IN ('clase-azul', 'class-azul', 'classic-azul');

  SELECT id INTO clase_brand_id
  FROM public.brands
  WHERE slug = 'clase-azul'
  LIMIT 1;

  IF clase_brand_id IS NULL THEN
    INSERT INTO public.brands (name, slug)
    VALUES ('Clase Azul', 'clase-azul')
    RETURNING id INTO clase_brand_id;
  ELSE
    UPDATE public.brands SET name = 'Clase Azul' WHERE id = clase_brand_id;
  END IF;

  UPDATE public.products
  SET name = regexp_replace(name, '(classic|class) azul', 'Clase Azul', 'gi')
  WHERE name ~* '(classic|class) azul';

  UPDATE public.products AS product
  SET brand_id = clase_brand_id,
      category_id = CASE
        WHEN product.name ~* 'mezcal' THEN other_spirits_id
        ELSE tequila_id
      END
  WHERE product.category_id = ANY (COALESCE(clase_category_ids, ARRAY[]::uuid[]))
     OR product.name ~* 'clase azul';

  IF clase_category_ids IS NOT NULL THEN
    DELETE FROM public.promotion_categories
    WHERE category_id = ANY (clase_category_ids);
    DELETE FROM public.categories
    WHERE id = ANY (clase_category_ids)
      AND id NOT IN (tequila_id, other_spirits_id);
  END IF;
END;
$$;
