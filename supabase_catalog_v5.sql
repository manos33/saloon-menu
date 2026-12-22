-- After supabase_studio_v4.sql. Only drafts change. Review the prices before publishing.
begin;
do $$
declare
  groups jsonb := $groups$
[
  {"name":{"el":"Βότκα","en":"Vodka","de":"Vodka","fr":"Vodka","it":"Vodka"},"slug":"spirit-vodka","parent":"d4","layout":"spirits","icon":"fa-martini-glass","sort_order":1,"members":["smirnoff red","stolichnaya","absolut","russian standard","smirnoff north","ursus roter","belvedere","grey goose","ciroc","crystal head"]},
  {"name":{"el":"Τζιν","en":"Gin","de":"Gin","fr":"Gin","it":"Gin"},"slug":"spirit-gin","parent":"d4","layout":"spirits","icon":"fa-leaf","sort_order":2,"members":["bombay saphire","gordon's","gordon's pink","beefeater","tanqueray","tanqueray no10","monkey 47","hendrick's","g-vine","roku","opihr"]},
  {"name":{"el":"Ρούμι","en":"Rum","de":"Rum","fr":"Rhum","it":"Rum"},"slug":"spirit-rum","parent":"d4","layout":"spirits","icon":"fa-anchor","sort_order":3,"members":["artesano white","artesano dark aged","bacardi blanco","havana 3 anos","havana reserva","havana 7 anos","plantation","plantation pineapple","plantation o.f.t.d","plantation doubled aged","captain morgan","diplomatico reserva","matusalem reserva","el dorado 12 years","appleton estate 12 years","don pappa","sailor jerry spiced","dictador 12 years"]},
  {"name":{"el":"Ουίσκι","en":"Whiskey","de":"Whiskey","fr":"Whisky","it":"Whiskey"},"slug":"spirit-whiskey","parent":"d4","layout":"spirits","icon":"fa-whiskey-glass","sort_order":4,"members":["johnnie walker red","johnnie walker black 12","haig","ballantine's","dewars","famous grouse","cutty sark","jameson","buffalo trace","four roses","jack daniel's","southern comfort","lagavulin 16 years","dimple gold 15 years","glenfiddich 12 years","cardhu 12 years","chivas 12 years","bushmill's"]},
  {"name":{"el":"Τεκίλα & Μεζκάλ","en":"Tequila & Mezcal","de":"Tequila & Mezkal","fr":"Tequila & Mezcal","it":"Tequila & Mezcal"},"slug":"spirit-tequila","parent":"d4","layout":"spirits","icon":"fa-sun","sort_order":5,"members":["jose cuervo blanco","jose cuervo reposado","el patron premium blanco","el patron anejo","olmega fusion dark chocolate","ocho blanco","don ramon joven","san cosmo"]},
  {"name":{"el":"Απεριτίβο & Βερμούτ","en":"Aperitivo & Vermouth","de":"Aperitivo & Vermouth","fr":"Apéritif & Vermouth","it":"Aperitivo & Vermouth"},"slug":"spirit-aperitivo","parent":"d4","layout":"spirits","icon":"fa-wine-glass","sort_order":6,"members":["carpano antica formula","martini bianco","martini rosso","martini dry","ottos athens vermouth","gozio amaretto","campari bitter","fernet branca","disaronno","aperol aperitivo","amaro montenegro"]},
  {"name":{"el":"Λικέρ & Μπράντι","en":"Liqueurs & Brandy","de":"Likör & Brandy","fr":"Liqueurs & Brandy","it":"Liquori & Brandy"},"slug":"spirit-liqueur","parent":"d4","layout":"spirits","icon":"fa-wine-bottle","sort_order":7,"members":["italicus","cointreau","batida de coco","skinos","passoa","malibu","tia maria","bailey's","drambuie","apple sourz","pisang ambon","sambuca black","sambuca blanco","limoncello","frangelico","jagermeister","metaxa 3","metaxa 5","metaxa 7","hennessy"]},
  {"name":{"en":"Smoothies","el":"Smoothies","de":"Smoothies","fr":"Smoothies","it":"Smoothies"},"parent":"d6","layout":"smoothies","icon":"fa-blender","slug":"beverage-smoothies","sort_order":1,"members":["sweet delight","detox & glow","energy & superfood","fitness & fiber","ultra hydration","tropical vibe","antioxidant boost","fresh & herbal","high protein","dessert style","cheat day sweet","creamy delight"]},
  {"name":{"en":"Signature Cocktails","el":"Signature Cocktails","fr":"Cocktails signatures","it":"Cocktail signature","de":"Signature Cocktails"},"parent":"d1","layout":"signature","icon":"fa-star","slug":"cocktail-signature","sort_order":1},
  {"name":{"en":"Classics","el":"Κλασικά","fr":"Classiques","it":"Classici","de":"Klassiker"},"parent":"d1","layout":"list","icon":"fa-martini-glass-citrus","slug":"cocktail-classics","sort_order":2}
]
$groups$;
  signatures jsonb := $cards$
[
  {"name":{"en":"BEHIND HER EYES","el":"BEHIND HER EYES"},"description":{"el":"Μαύρο Ρούμι • Λάιμ • Χυμός Ανανά • Πουρές Φρούτων Πάθους • Σιρόπι Πικραμύγδαλο • Angostura Bitters","en":"Black Rum • Lime • Pineapple Juice • Passion Fruit Puree • Orgeat Syrup • Angostura Bitters","de":"Schwarzer Rum • Limette • Ananassaft • Passionsfruchtpüree • Orgeat-Sirup • Angostura Bitters","fr":"Rhum Brun • Lime • Jus d'Ananas • Purée de Fruits de la Passion • Sirop d'Orgeat • Angostura Bitters","it":"Rum Scuro • Lime • Succo d'Ananas • Purea di Frutto della Passione • Sciroppo d'Orzata • Angostura Bitters"},"taste":{"el":"ΓΛΥΚΟ & ΤΡΟΠΙΚΟ","en":"SWEET & TROPICAL","de":"SÜß & TROPISCH","fr":"DOUX & TROPICAL","it":"DOLCE & TROPICALE"},"icon_url":"behind_her_eyes.png","image_url":"spotlight_behind_her_eyes.png","price":12,"sort_order":1},
  {"name":{"en":"TRUTH OR DARE","el":"TRUTH OR DARE"},"description":{"el":"Τεκίλα Λευκή • Aperol • Αγαύη • Λάιμ • Grapefruit Bitters • Ροζ Σόδα Grapefruit","en":"Tequila Blanco • Aperol • Agave • Lime • Grapefruit Bitters • Pink Grapefruit Soda","de":"Tequila Blanco • Aperol • Agave • Limette • Grapefruit Bitters • Rosa Grapefruitsoda","fr":"Tequila Blanco • Aperol • Agave • Lime • Grapefruit Bitters • Soda de Pamplemousse Rose","it":"Tequila Blanco • Aperol • Agave • Lime • Grapefruit Bitters • Soda al Pompelmo Rosa"},"taste":{"el":"ΓΛΥΚΟΠΙΚΡΟ & ΚΙΤΡΩΔΕΣ","en":"BITTERSWEET & CITRUSY","de":"SÜß-BITTER & ZITRUSIG","fr":"AMER-DOUX & CITRONNÉ","it":"AMARO-DOLCE & AGRUMATO"},"icon_url":"truth_or_dare.png","price":10,"sort_order":2},
  {"name":{"en":"WHITE O'HARA","el":"WHITE O'HARA"},"description":{"el":"Τζιν • Λάιμ • Τριαντάφυλλο • Μανταρίνι • Bitters Περγαμόντο","en":"Gin • Lime • Rose • Mandarin • Bergamot Bitters","de":"Gin • Limette • Rose • Mandarine • Bergamot Bitters","fr":"Gin • Lime • Rose • Mandarine • Bergamot Bitters","it":"Gin • Lime • Rosa • Mandarino • Bergamot Bitters"},"taste":{"el":"ΑΝΘΙΚΟ & ΕΛΑΦΡΥ","en":"FLORAL & LIGHT","de":"BLUMIG & LEICHT","fr":"FLORAL & LÉGER","it":"FLOREALE & LEGGERO"},"icon_url":"white_ohara.png","price":10,"sort_order":3},
  {"name":{"en":"NETFLIX N' CHILL","el":"NETFLIX N' CHILL"},"description":{"el":"Βότκα • Αλατισμένη Καραμέλα • Ποπκόρν • Ανανάς","en":"Vodka • Salted Caramel • Popcorn • Pineapple","de":"Wodka • Gesalzenes Karamell • Popcorn • Ananas","fr":"Vodka • Caramel Salé • Popcorn • Ananas","it":"Vodka • Caramello Salato • Popcorn • Ananas"},"taste":{"el":"ΓΛΥΚΟ & ΚΡΕΜΩΔΕΣ","en":"SWEET & CREAMY","de":"SÜß & CREMIG","fr":"DOUX & CRÉMEUX","it":"DOLCE & CREMOSO"},"icon_url":"netflix_n_chill.png","price":11,"sort_order":4},
  {"name":{"en":"NEW ZEALAND","el":"NEW ZEALAND"},"description":{"el":"Τζιν • Ακτινίδιο • Αγγούρι • Λεβάντα • Λάιμ • Ασπράδι Αυγού • Bitters Σέλινο","en":"Gin • Kiwi • Cucumber • Lavender • Lime • Egg White • Celery Bitters","de":"Gin • Kiwi • Gurke • Lavendel • Limette • Eiweiß • Sellerie Bitters","fr":"Gin • Kiwi • Concombre • Lavande • Lime • Blanc d'Œuf • Céleri Bitters","it":"Gin • Kiwi • Cetriolo • Lavanda • Lime • Albume • Celery Bitters"},"taste":{"el":"ΔΡΟΣΕΡΟ & ΒΟΤΑΝΙΚΟ","en":"FRESH & BOTANICAL","de":"FRISCH & BOTANISCH","fr":"FRAIS & BOTANIQUE","it":"FRESCO & BOTANICO"},"icon_url":"new_zealand.png","price":11,"sort_order":5},
  {"name":{"en":"LIGHT IT UP","el":"LIGHT IT UP"},"description":{"el":"Ουίσκι Bourbon • Φρέσκο Ροδάκινο • Tia Maria • Σιρόπι Βανίλια","en":"Bourbon Whiskey • Fresh Peach • Tia Maria • Vanilla Syrup","de":"Bourbon Whiskey • Frischer Pfirsich • Tia Maria • Vanillesirup","fr":"Whiskey Bourbon • Pêche Fraîche • Tia Maria • Sirop de Vanille","it":"Bourbon Whiskey • Pesca Fresca • Tia Maria • Sciroppo di Vaniglia"},"taste":{"el":"ΠΛΟΥΣΙΟ & ΚΑΠΝΙΣΤΟ","en":"RICH & SMOKY","de":"REICH & RAUCHIG","fr":"RICHE & FUMÉ","it":"RICCO & AFFUMICATO"},"icon_url":"light_it_up.png","price":11,"sort_order":6},
  {"name":{"en":"FEELS LIKE SUMMER","el":"FEELS LIKE SUMMER"},"description":{"el":"Τζιν • Καρπούζι • Λάιμ • Αγαύη • Μέλι","en":"Gin • Watermelon • Lime • Agave • Honey","de":"Gin • Wassermelone • Limette • Agave • Honig","fr":"Gin • Pastèque • Lime • Agave • Miel","it":"Gin • Anguria • Lime • Agave • Miele"},"taste":{"el":"ΕΛΑΦΡΥ & ΦΡΟΥΤΩΔΕΣ","en":"LIGHT & FRUITY","de":"LEICHT & FRUCHTIG","fr":"LÉGER & FRUITÉ","it":"LEGGERO & FRUTTATO"},"icon_url":"feels_like_summer.png","price":11,"sort_order":7},
  {"name":{"en":"BITE MY COOKIE","el":"BITE MY COOKIE"},"description":{"el":"Μαύρο Ρούμι • Tia Maria • Αλατισμένη Καραμέλα • Μπισκότο Σοκολάτας • Espresso • Bitters Σοκολάτας","en":"Dark Rum • Tia Maria • Salted Caramel • Choco Cookie • Espresso • Choco Bitters","de":"Schwarzer Rum • Tia Maria • Gesalzenes Karamell • Schokoladenkeks • Espresso • Schokoladen Bitters","fr":"Rhum Brun • Tia Maria • Caramel Salé • Cookie au Chocolat • Espresso • Bitters au Chocolat","it":"Rum Scuro • Tia Maria • Caramello Salato • Biscotto al Cioccolato • Espresso • Choco Bitters"},"taste":{"el":"ΓΛΥΚΟ & ΕΠΙΔΟΡΠΙΟ","en":"SWEET DESSERT","de":"SÜß & DESSERT","fr":"DOUX DESSERT","it":"DOLCE DESSERT"},"icon_url":"bite_my_cookie.png","price":12,"sort_order":8},
  {"name":{"en":"TEDDY BEAR","el":"TEDDY BEAR"},"description":{"el":"Βότκα • Chambord • Λάιμ • Cranberry • Τσιχλόφουσκα • Ασπράδι Αυγού","en":"Vodka • Chambord • Lime • Cranberry • Bubblegum • Egg White","de":"Wodka • Chambord • Limette • Cranberry • Kaugummi • Eiweiß","fr":"Vodka • Chambord • Lime • Canneberge • Bubblegum • Blanc d'Œuf","it":"Vodka • Chambord • Lime • Mirtillo Rosso • Bubblegum • Albume"},"taste":{"el":"ΓΛΥΚΟ & ΒΕΛΟΥΔΙΝΟ","en":"SWEET & VELVETY","de":"SÜß & SAMTIG","fr":"DOUX & VELOUTÉ","it":"DOLCE & VELLUTATO"},"icon_url":"teddy_bear.png","price":11,"sort_order":9},
  {"name":{"en":"MASTIHA-RI","el":"MASTIHA-RI"},"description":{"el":"Βότκα • Μαστίχα • Λάιμ • Καρύδα • Falernum • Δυόσμος","en":"Vodka • Masticha • Lime • Coconut • Falernum • Mint","de":"Wodka • Mastix • Limette • Kokos • Falernum • Minze","fr":"Vodka • Mastiha • Lime • Noix de Coco • Falernum • Menthe","it":"Vodka • Mastiha • Lime • Cocco • Falernum • Menta"},"taste":{"el":"ΑΡΩΜΑΤΙΚΟ & ΔΡΟΣΕΡΟ","en":"AROMATIC & REFRESHING","de":"AROMATISCH & ERFRISCHEND","fr":"AROMATIQUE & RAFRAÎCHISSANT","it":"AROMATICO & RINFRESCANTE"},"icon_url":"mastiha-ri.png","price":11,"sort_order":10},
  {"name":{"en":"SPICY GENTLEMAN","el":"SPICY GENTLEMAN"},"description":{"el":"Τεκίλα Λευκή • Λάιμ • Italicus • Ανανάς • Φρούτα του Πάθους • Τσίλι • Tabasco","en":"Tequila Blanco • Lime • Italicus • Pineapple • Passion Fruit • Chili • Tabasco","de":"Tequila Blanco • Limette • Italicus • Ananas • Passionsfrucht • Chili • Tabasco","fr":"Tequila Blanco • Lime • Italicus • Ananas • Fruits de la Passion • Chili • Tabasco","it":"Tequila Blanco • Lime • Italicus • Ananas • Frutto della Passione • Peperoncino • Tabasco"},"taste":{"el":"ΠΙΚΑΝΤΙΚΟ & ΕΞΩΤΙΚΟ","en":"SPICY & EXOTIC","de":"WÜΡΖΙΓ & EXOTISCH","fr":"ÉPICÉ & EXOTIQUE","it":"SPEZIATO & ESOTICO"},"icon_url":"spicy_gentleman.png","price":11,"sort_order":11}
]
$cards$;
  m saloon.collections;
  doc jsonb; spec jsonb; section jsonb; parent jsonb; drink jsonb;
  sections jsonb; products jsonb;
  existing jsonb; target text; parent_id text; drink_name text;
begin
  for m in select * from saloon.collections for update loop
    doc := m.draft;
    if doc->>'catalog_version' = '5' then continue; end if;
    sections := doc->'subcategories';
    products := doc->'items';
    for spec in select value from jsonb_array_elements(groups) loop
      select c into parent from jsonb_array_elements(doc->'categories') c
        where c->>'mode'='drinks' and c->>'slug'=spec->>'parent';
      if parent is null then continue; end if;
      parent_id := parent->>'id';
      select s into section from jsonb_array_elements(sections) s
        where s->>'category_id'=parent_id and (s->>'slug'=spec->>'slug'
          or lower(trim(s#>>'{name,en}'))=lower(spec#>>'{name,en}'))
        limit 1;
      if section is null then
        target := gen_random_uuid()::text;
        section := (spec-'members'-'parent') || jsonb_build_object(
          'id',target,'category_id',parent_id,'is_visible',true,'extras','[]'::jsonb);
        sections := sections || jsonb_build_array(section);
      else
        target := section->>'id';
        select jsonb_agg(case when s->>'id'=target then jsonb_build_object('layout',spec->>'layout')||s else s end order by n)
          into sections from jsonb_array_elements(sections) with ordinality t(s,n);
      end if;
      if spec->>'layout'='signature' then
        for drink in select value from jsonb_array_elements(signatures) loop
          drink_name := lower(drink#>>'{name,en}');
          select i into existing from jsonb_array_elements(products) i
            where i->>'category_id'=parent_id and lower(trim(i#>>'{name,en}'))=drink_name limit 1;
          if existing is null then
            products := products || jsonb_build_array(drink || jsonb_build_object(
              'id',gen_random_uuid(),'category_id',parent_id,'subcategory_id',target,
              'is_visible',true,'is_sold_out',false));
          else
            select jsonb_agg(case when i->>'id'=existing->>'id' then
              drink || jsonb_strip_nulls(i) || jsonb_build_object('subcategory_id',coalesce(i->>'subcategory_id',target))
              else i end order by n) into products
              from jsonb_array_elements(products) with ordinality t(i,n);
          end if;
        end loop;
      else
        select coalesce(jsonb_agg(case when i->>'category_id'=parent_id and i->>'subcategory_id' is null
          and (spec->>'slug'='cocktail-classics' or (spec->'members') ? lower(trim(i#>>'{name,en}')))
          then i || jsonb_build_object('subcategory_id',target) else i end order by n),'[]')
          into products from jsonb_array_elements(products) with ordinality t(i,n);
      end if;
    end loop;
    if sections is distinct from doc->'subcategories' or products is distinct from doc->'items' then
      select jsonb_agg(s order by (s->>'sort_order')::int,n) into sections
        from jsonb_array_elements(sections) with ordinality t(s,n);
      -- The original winter seed hides d1. Enable the requested tab in the draft only.
      doc := jsonb_set(doc,'{categories}',(select jsonb_agg(case when c->>'slug'='d1' and c->>'mode'='drinks'
        then c || '{"is_visible":true}'::jsonb else c end order by n)
        from jsonb_array_elements(doc->'categories') with ordinality t(c,n)));
      update saloon.collections set draft=doc || jsonb_build_object('catalog_version',5,
        'items',products,'subcategories',sections),revision=revision+1,updated=now() where id=m.id;
    end if;
  end loop;
end $$;
notify pgrst,'reload schema';
commit;
