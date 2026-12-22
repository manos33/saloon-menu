-- Saloon • menu.saloonbeachbar.com catalog reconciliation, 21 Dec 2026.
-- Run in project sxurflrazvrjvuswlavs after saving open admin edits.
-- Active collection only. Leaves published, stock, other seasons and reservations alone.
-- A copy of the previous draft goes to Admin > Collections > History.
begin;
do $sync$
declare
  target constant uuid := 'bc56bb4c-9a6b-4062-82cd-fcbd57476f81';
  patch constant jsonb := $catalog$
{"sections":[{"parent":"d4","slug":"spirit-vodka","name":{"de":"Vodka","el":"Βότκα","en":"Vodka","fr":"Vodka","it":"Vodka"},"layout":"spirits","sort_order":1,"icon":"fa-martini-glass","extras":[],"is_visible":true},
{"parent":"d6","slug":"beverage-smoothies","name":{"de":"Smoothies","el":"Smoothies","en":"Smoothies","fr":"Smoothies","it":"Smoothies"},"layout":"smoothies","sort_order":1,"icon":"fa-blender","extras":[],"is_visible":true},
{"parent":"d1","slug":"cocktail-signature","name":{"de":"Signature Cocktails","el":"Signature Cocktails","en":"Signature Cocktails","fr":"Cocktails signatures","it":"Cocktail signature"},"layout":"signature","sort_order":1,"icon":"fa-star","extras":[],"is_visible":true},
{"parent":"d4","slug":"spirit-gin","name":{"de":"Gin","el":"Τζιν","en":"Gin","fr":"Gin","it":"Gin"},"layout":"spirits","sort_order":2,"icon":"fa-leaf","extras":[],"is_visible":true},
{"parent":"d1","slug":"cocktail-classics","name":{"de":"Klassiker","el":"Κλασικά","en":"Classics","fr":"Classiques","it":"Classici"},"layout":"list","sort_order":2,"icon":"fa-martini-glass-citrus","extras":[],"is_visible":true},
{"parent":"d4","slug":"spirit-rum","name":{"de":"Rum","el":"Ρούμι","en":"Rum","fr":"Rhum","it":"Rum"},"layout":"spirits","sort_order":3,"icon":"fa-anchor","extras":[],"is_visible":true},
{"parent":"d4","slug":"spirit-whiskey","name":{"de":"Whiskey","el":"Ουίσκι","en":"Whiskey","fr":"Whisky","it":"Whiskey"},"layout":"spirits","sort_order":4,"icon":"fa-whiskey-glass","extras":[],"is_visible":true},
{"parent":"d4","slug":"spirit-tequila","name":{"de":"Tequila & Mezkal","el":"Τεκίλα & Μεζκάλ","en":"Tequila & Mezcal","fr":"Tequila & Mezcal","it":"Tequila & Mezcal"},"layout":"spirits","sort_order":5,"icon":"fa-sun","extras":[],"is_visible":true},
{"parent":"d4","slug":"spirit-aperitivo","name":{"de":"Aperitivo & Vermouth","el":"Απεριτίβο & Βερμούτ","en":"Aperitivo & Vermouth","fr":"Apéritif & Vermouth","it":"Aperitivo & Vermouth"},"layout":"spirits","sort_order":6,"icon":"fa-wine-glass","extras":[],"is_visible":true},
{"parent":"d4","slug":"spirit-liqueur","name":{"de":"Likör & Brandy","el":"Λικέρ & Μπράντι","en":"Liqueurs & Brandy","fr":"Liqueurs & Brandy","it":"Liquori & Brandy"},"layout":"spirits","sort_order":7,"icon":"fa-wine-bottle","extras":[],"is_visible":true},
{"parent":"d4","slug":"spirit-greek","name":{"en":"Greek Tradition","el":"Ελληνική παράδοση","de":"Griechische Tradition","fr":"Tradition grecque","it":"Tradizione greca"},"sort_order":8,"icon":"fa-wine-glass","extras":[],"layout":"spirits","is_visible":true},
{"parent":"d6","slug":"gourmet-chocolate","name":{"en":"Gourmet Chocolates","el":"Σοκολάτες","de":"Trinkschokolade","fr":"Chocolats","it":"Cioccolate"},"sort_order":0,"icon":"fa-mug-hot","extras":[{"label":{"en":"Classic","el":"Κλασική","de":"Klassisch","fr":"Classique","it":"Classica"},"price":0},{"label":{"en":"White","el":"Λευκή","de":"Weiß","fr":"Blanc","it":"Bianca"},"price":0},{"label":{"en":"Salted Caramel","el":"Salted Caramel","de":"Salted Caramel","fr":"Salted Caramel","it":"Salted Caramel"},"price":0},{"label":{"en":"Biscoto","el":"Biscoto","de":"Biscoto","fr":"Biscoto","it":"Biscoto"},"price":0}],"layout":"list","is_visible":true},
{"parent":"d2","slug":"sparkling-wines","name":{"en":"Sparkling Wines","el":"Αφρώδη κρασιά","de":"Schaumweine","fr":"Vins effervescents","it":"Vini spumanti"},"sort_order":5,"icon":"fa-champagne-glasses","extras":[],"layout":"list","is_visible":true},
{"parent":"d2","slug":"house-wine","name":{"en":"House Wine","el":"Κρασί χύμα","de":"Hauswein","fr":"Vin maison","it":"Vino della casa"},"sort_order":6,"icon":"fa-wine-bottle","extras":[],"layout":"list","is_visible":true},
{"parent":"d3","slug":"draught","name":{"en":"Draught","el":"Βαρελίσιες","de":"Vom Fass","fr":"Pression","it":"Alla spina"},"sort_order":1,"icon":"fa-beer-mug-empty","extras":[{"label":{"en":"add a refreshment and make it a Diesel, Radler, Shandy, or Orange Radler","el":"προσθέστε αναψυκτικό και κάντε την Diesel, Radler, Shandy ή Orange Radler","de":"mit Limonade mischen zu Diesel, Radler, Shandy oder Orange Radler","fr":"ajoutez une boisson gazeuse pour faire un Diesel, Radler, Shandy ou Orange Radler","it":"aggiungi una bibita e crei un Diesel, Radler, Shandy o Orange Radler"},"price":0.5}],"layout":"list","is_visible":true},
{"parent":"d3","slug":"kirki-craft","name":{"en":"Kirki Beers","el":"Μπύρες Κίρκη","de":"Kirki Biere","fr":"Bières Kirki","it":"Birre Kirki"},"sort_order":2,"icon":"fa-beer-mug-empty","extras":[],"layout":"list","is_visible":true},
{"parent":"d3","slug":"bottles","name":{"en":"Bottles","el":"Φιάλες","de":"Flaschen","fr":"Bouteilles","it":"Bottiglie"},"sort_order":3,"icon":"fa-wine-bottle","extras":[],"layout":"list","is_visible":true},
{"parent":"d3","slug":"ciders-rtd","name":{"en":"Ciders & RTD","el":"Μηλίτες & RTD","de":"Cider & RTD","fr":"Cidres & RTD","it":"Sidri & RTD"},"sort_order":4,"icon":"fa-apple-whole","extras":[],"layout":"list","is_visible":true}],"updates":[{"id":"0b6b1426-ff68-4b46-9f99-0c592bdeb5cf","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"ebda8605-1b0b-498c-a6e5-5d71f52b5239","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"7e4dcebd-0bf7-4ba3-9e8e-8ca83ab9471e","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"f711dd40-b012-4734-b838-cd32cc1f3d12","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"eca2e1bd-ee85-4f0c-b301-763613580a45","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"5a6094f9-5bce-44f1-9068-e88d798b6bd4","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"a25a84e3-587f-4641-babb-261d0a0093af","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"13a81a98-5302-4391-88db-153ee72c7b45","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"4acd43f8-ee71-4784-90b1-b5029eed5eff","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"eedbd34a-2251-43ac-bdc0-557cac6c5e13","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"03ffd670-a9f1-47ef-ac3d-5a8bc68dc0b1","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"0995349b-81fc-4f01-adcf-cc26ecdf70a5","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"7c990c71-f4ba-4814-8f6b-2543767f9dc6","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"03a88588-d457-43b9-85ac-2da932d729f6","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"9d1a7696-daae-4122-9483-ab05e4e0a0a5","group":"cocktail-classics","parent":"d1","old":{"is_visible":true},"change":{"is_visible":false}},
{"id":"6971a7ea-6c7e-4e2b-aad4-d900e91a73e8","group":"cocktail-classics","parent":"d1","old":{"description":{}},"change":{"description":{"en":"Watermelon · Lime · Agave · Honey","el":"Καρπούζι · Λάιμ · Αγαύη · Μέλι","de":"Wassermelone · Limette · Agave · Honig","fr":"Pastèque · Lime · Agave · Miel","it":"Anguria · Lime · Agave · Miele"}}},
{"id":"8151d91b-2512-41c4-b9a2-0af9cd057ad3","group":"cocktail-classics","parent":"d1","old":{"description":{}},"change":{"description":{"en":"Lime · Pineapple Juice · Passion Fruit · Orgeat Syrup","el":"Λάιμ · Χυμός Ανανά · Passion Fruit · Πικραμύγδαλο","de":"Limette · Ananassaft · Passionsfrucht · Orgeat-Sirup","fr":"Lime · Jus d'Ananas · Fruits de la Passion · Sirop d'Orgeat","it":"Lime · Succo d'Ananas · Frutto della Passione · Sciroppo d'Orzata"}}},
{"id":"a123c201-0585-4c08-a833-fe7345c8f79c","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"bc892c47-c298-4c25-b9dc-b6f6cf3fcf49","group":"cocktail-classics","parent":"d1","old":{},"change":{}},
{"id":"403ce8df-5a7b-419a-9398-1529524e8480","group":"d2-white","parent":"d2","old":{},"change":{}},
{"id":"bc388931-c44d-4a40-8de6-4f1eb0c9e1b8","group":"d2-white","parent":"d2","old":{},"change":{}},
{"id":"d8301add-d746-40b9-b0aa-b5e64f3aa913","group":"d2-white","parent":"d2","old":{},"change":{}},
{"id":"390c9316-8914-4a1a-932f-c004d3481368","group":"d2-white","parent":"d2","old":{},"change":{}},
{"id":"edb81cce-a2db-49c5-99e4-3ba88d0f34f1","group":"d2-white","parent":"d2","old":{},"change":{}},
{"id":"c567ca9d-c962-4168-aae7-068909af04f5","group":"d2-white","parent":"d2","old":{},"change":{}},
{"id":"d9fb14ad-2767-4236-aa36-e70dbcc3b27c","group":"d2-white","parent":"d2","old":{},"change":{}},
{"id":"92ee296c-e399-4b85-9909-ac1ec634eb3d","group":"d2-white","parent":"d2","old":{},"change":{}},
{"id":"6b1f5218-d730-4b9c-8673-97d560c533bd","group":"d2-rose","parent":"d2","old":{},"change":{}},
{"id":"527ac2c3-5005-4a18-8ec0-06c1b4327dce","group":"d2-rose","parent":"d2","old":{},"change":{}},
{"id":"062a5def-d0c0-4525-97f9-e9e10aa2c27c","group":"d2-rose","parent":"d2","old":{},"change":{}},
{"id":"799f77f6-60dc-451d-98c9-d74d621b10ce","group":"d2-rose","parent":"d2","old":{},"change":{}},
{"id":"db1b477d-e3a8-4f32-a3db-be5fef48f884","group":"d2-red","parent":"d2","old":{},"change":{}},
{"id":"ae9a83b8-885b-49d1-ae62-c48237a424a1","group":"d2-red","parent":"d2","old":{},"change":{}},
{"id":"9dc23afe-030b-4164-bc7b-73b276d0d994","group":"d2-red","parent":"d2","old":{},"change":{}},
{"id":"a37d2755-5220-4168-a132-cfd7251cb559","group":"d2-red","parent":"d2","old":{},"change":{}},
{"id":"c1404ce8-1942-46d4-b56f-96fb7787b48c","group":"d2-red","parent":"d2","old":{},"change":{}},
{"id":"a553388e-4bac-44f1-b658-c04d0298f0a2","group":"d2-red","parent":"d2","old":{},"change":{}},
{"id":"ab90f5a7-45c4-4081-b34c-b4f8c850e3b4","group":"d2-red","parent":"d2","old":{},"change":{}},
{"id":"a09c45d8-b83e-4541-a01d-6dcf3137eddf","group":"d2-red","parent":"d2","old":{},"change":{}},
{"id":"94833b89-4bd9-494a-81ad-136c9b50669a","group":"d2-red","parent":"d2","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":4},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":0.5},{"label":{"el":"Μεγάλο / Επιλογή 3","en":"Large / Option 3"},"price":9}],"price":4},"change":{"variants":[{"label":{"en":"Glass","el":"Ποτήρι","de":"Glas","fr":"Verre","it":"Calice"},"price":4},{"label":{"en":"0.5 L"},"price":9},{"label":{"en":"1 L"},"price":15}],"price":4}},
{"id":"bd067aab-5491-4a7f-86bd-27fe41b7c5e9","group":"draught","parent":"d3","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":300},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":300},{"label":{"el":"Μεγάλο / Επιλογή 3","en":"Large / Option 3"},"price":300}],"price":300,"description":{"de":"Klein (300ml)","el":"Μικρή (300ml)","en":"Small (300ml)","fr":"Petite (300ml)","it":"Piccola (300ml)"}},"change":{"variants":[{"label":{"en":"Small · 300 ml","el":"Μικρή · 300 ml","de":"Klein · 300 ml","fr":"Petite · 300 ml","it":"Piccola · 300 ml"},"price":4.5},{"label":{"en":"Large · 500 ml","el":"Μεγάλη · 500 ml","de":"Groß · 500 ml","fr":"Grande · 500 ml","it":"Grande · 500 ml"},"price":5.5}],"price":4.5,"description":{}}},
{"id":"964b4693-ff0a-43b0-9ced-155a1c6cf797","group":"draught","parent":"d3","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":4},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":5}],"price":4,"is_visible":true},"change":{"variants":[{"label":{"en":"Small","el":"Μικρή","de":"Klein","fr":"Petite","it":"Piccola"},"price":4},{"label":{"en":"Large","el":"Μεγάλη","de":"Groß","fr":"Grande","it":"Grande"},"price":5}],"price":4,"is_visible":false}},
{"id":"d74ef9ab-02ec-411f-9c35-96479ad7d043","group":"kirki-craft","parent":"d3","old":{"is_visible":true},"change":{"is_visible":false}},
{"id":"ecd2855e-f149-4c07-9273-4d0712306272","group":"kirki-craft","parent":"d3","old":{"is_visible":true},"change":{"is_visible":false}},
{"id":"e70cf0be-425a-4825-b1fd-a8eedf9f08d0","group":"kirki-craft","parent":"d3","old":{"is_visible":true},"change":{"is_visible":false}},
{"id":"87fa06e0-ec3e-4d40-9bde-9cef9547e365","group":"kirki-craft","parent":"d3","old":{"is_visible":true},"change":{"is_visible":false}},
{"id":"f361a698-7d11-44d9-a4d3-7d40a9c12cb2","group":"kirki-craft","parent":"d3","old":{"is_visible":true},"change":{"is_visible":false}},
{"id":"92d3b5c4-143b-4ca3-a500-981cfb9323ed","group":"bottles","parent":"d3","old":{"description":{"de":"Normal","el":"Απλή","en":"Regular","fr":"Classique","it":"Classica"}},"change":{"description":{"en":"Regular · Radler · 0% Alc.","el":"Απλή · Radler · 0% Αλκ.","de":"Normal · Radler · 0% Alk.","fr":"Classique · Radler · 0% Alc.","it":"Classica · Radler · 0% Alc."}}},
{"id":"657aeec7-3e00-4cad-96c3-41e5f0e8860c","group":"bottles","parent":"d3","old":{"description":{"de":"Normal","el":"Απλή","en":"Regular","fr":"Classique","it":"Classica"}},"change":{"description":{"en":"Regular · Dark · 0% Alc.","el":"Απλή · Dark · 0% Αλκ.","de":"Normal · Dunkel · 0% Alk.","fr":"Classique · Brune · 0% Alc.","it":"Classica · Scura · 0% Alc."}}},
{"id":"b69b7dcb-d762-4872-8504-45a50c7f8926","group":"bottles","parent":"d3","old":{},"change":{}},
{"id":"e1eca44c-8494-4eab-aaa7-1b10e974e7f5","group":"bottles","parent":"d3","old":{},"change":{}},
{"id":"a88ef654-b7e3-4ed9-83f0-98720d5d341c","group":"bottles","parent":"d3","old":{},"change":{}},
{"id":"0f367cb8-8ad3-4054-8af5-219dfb595e31","group":"bottles","parent":"d3","old":{},"change":{}},
{"id":"7faea82a-5e18-40c8-845a-cd85f351a748","group":"ciders-rtd","parent":"d3","old":{"description":{"de":"Apfel","el":"Μήλο","en":"Apple","fr":"Pomme","it":"Mela"}},"change":{"description":{"en":"Apple · Cherry","el":"Μήλο · Κεράσι","de":"Apfel · Kirsche","fr":"Pomme · Cerise","it":"Mela · Ciliegia"}}},
{"id":"9d7fa446-1b72-4c6d-947b-6cd9b8faf238","group":"ciders-rtd","parent":"d3","old":{"description":{"de":"Apfel","el":"Μήλο","en":"Apple","fr":"Pomme","it":"Mela"}},"change":{"description":{"en":"Apple · Red Berries","el":"Μήλο · Κόκκινα Μούρα","de":"Apfel · Rote Beeren","fr":"Pomme · Fruits Rouges","it":"Mela · Frutti Rossi"}}},
{"id":"d8b3ed7a-b9ef-46a0-a0b1-e06579fc3026","group":"ciders-rtd","parent":"d3","old":{"description":{"el":"Energy","en":"Energy"}},"change":{"description":{"en":"Energy","el":"Energy","de":"Energy","fr":"Energy","it":"Energy"}}},
{"id":"b4e5bc8d-8400-4e94-b3bc-85feca8ffaf2","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"335eb096-3ac4-4469-b3c5-5071cf378442","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"75cd8bda-9ce2-46d4-adf5-2294ee9ee92d","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"05643d05-626f-4fe5-b764-2bbc1963817b","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"8a8d5939-c8a1-435b-989a-c686f1f7083c","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"dccc9abe-7e7c-46ce-ad5e-43d0c5cd4487","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"c8ad571e-a1ce-47f2-9d26-b34e020d7a02","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"a1daf5d5-1010-4a02-ae9d-9883cb3ad7b9","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"0ce742b9-6ce8-4d9e-9de8-e99ec87af761","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"e548c180-c6cf-42f8-b904-4fd5d9192066","group":"spirit-vodka","parent":"d4","old":{},"change":{}},
{"id":"75d77d72-4843-4c4b-8e48-e5bb068f9f26","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"11ea5ebe-eac1-4b07-b74a-5df5acf5ff75","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"c4b611ba-065e-49af-8c8b-9089a5bf32bd","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"07d44b0e-f4c5-41a6-9da9-b65404e8ea38","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"85d52594-934e-4f25-9f31-6ac9eccbe5bc","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"ab615acf-babd-4ec2-8470-2475821eace1","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"4c5b9a10-8534-4550-8b25-e96f394e6ac5","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"7ca28205-7304-438a-8116-6862a0628ec7","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"b4bb73eb-059a-43f8-8b6c-de40a89e6b66","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"d8d42acf-f270-4252-b067-09c8ba9e0393","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"5f60cf0f-913c-4310-b4de-1ab1b1e5bf8d","group":"spirit-gin","parent":"d4","old":{},"change":{}},
{"id":"81909f49-ef61-4f24-8657-2c2dcea42fba","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"3323d8fa-6ab5-4dc9-bad6-8c10206ab9a4","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"b23504f7-908d-428b-abf4-a5a03142a4b7","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"10bb1441-fd05-423a-8f03-62ae80aac976","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"d51700e7-9728-4b7c-aefc-b1162e759fda","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"e31d78f4-9b7a-45e4-ba89-ab2c157d1184","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"da9b928a-7f1a-4dd9-945c-dd38643af641","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"c908b8b0-fcb8-4fef-b607-2fae7c972a11","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"be3e68ee-6c26-4ec9-8c96-432f4f22a406","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"9645b662-3b28-45b5-af57-f708bdde6a0d","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"97752fe3-ab81-4e15-bc18-c94b84c03384","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"5f9c6694-a14a-4cd7-be0f-20e13f7c35bd","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"8bad85d8-b24b-43ee-88e4-357ca45db2a9","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"c564c823-924d-48e3-b107-869796a870be","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"9cc9272c-2560-4aca-8bc4-e3e83d291a56","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"d18ed060-5032-4ac6-a515-06ec023a976d","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"b65ef9ff-b3ff-4584-bed4-fe6650c81b45","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"3c1420a9-a860-4312-b42f-5ecb771af58b","group":"spirit-rum","parent":"d4","old":{},"change":{}},
{"id":"c452d08b-ff47-416a-9653-0ee381aaa13c","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"bda95020-295c-4bdb-a99e-39084be52999","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"bb4f1e09-7c3f-4d84-aeed-d9e3e0f4bc3d","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"ca7f8c0b-1a34-4cdf-9c93-15fab0c85874","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"4cb4b4b3-bf6e-45bf-8dd6-cfe50c01eea0","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"6a964715-e36c-4a8e-9906-2708fcb83ed8","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"d30f0ff6-3a44-49a8-a57b-c0e1d337bc7a","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"a4f597d8-0232-4625-aa80-2ad76c10870c","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"5ea4ba6d-8330-42b0-8c15-384d99e0dda3","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"ea29cec7-6b92-487a-868e-e22b06ee0911","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"10c201da-111c-4368-a40d-9950c1debb3e","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"4a4c3de9-b573-4a5f-8ffd-3c6160bc4e97","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"c4f61049-788f-40de-b4e8-1397fa19ebb5","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"e88d6123-818b-4551-b187-58487edd2334","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"c9944887-a540-43d5-ba3e-279e1ede20cc","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"0de9d0b2-b8f2-47cd-8878-b0a61d1c536c","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"c9ba3d36-1281-4ca0-99fe-43514cfe4943","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"6c47bb73-ecca-49e2-8c5a-172aa75830e3","group":"spirit-whiskey","parent":"d4","old":{},"change":{}},
{"id":"2eb9aa8b-18d2-48bc-8785-1e33cbe2a3e5","group":"spirit-tequila","parent":"d4","old":{},"change":{}},
{"id":"30e71ac0-cbb5-4592-bf74-4c1e75c540c3","group":"spirit-tequila","parent":"d4","old":{},"change":{}},
{"id":"9605a5dd-9ea5-4150-a096-7e99394b507f","group":"spirit-tequila","parent":"d4","old":{},"change":{}},
{"id":"558db934-a2ee-45f0-9f7e-1e48883d6a24","group":"spirit-tequila","parent":"d4","old":{},"change":{}},
{"id":"f0dacb80-b65a-49c1-a746-d4b682a5cad3","group":"spirit-tequila","parent":"d4","old":{},"change":{}},
{"id":"e5cbce30-0996-4787-ba62-ed7b18026c2d","group":"spirit-tequila","parent":"d4","old":{},"change":{}},
{"id":"669a5cb8-1f04-4a33-84c3-5e726def80ba","group":"spirit-tequila","parent":"d4","old":{},"change":{}},
{"id":"c2577dea-b523-44b8-a579-ea5bbfd145a5","group":"spirit-tequila","parent":"d4","old":{},"change":{}},
{"id":"1913839a-54fd-4e16-ab68-b493e1a51087","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"c9140c04-576a-4097-adf1-4584960493c2","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"80247c5b-4d1d-40fc-96ed-1c42bf29c48c","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"334928f1-8b5d-44f6-8639-3eb1d6dd9a70","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"37909a55-7e39-411f-ab5c-817f687cfca2","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"ec7492ae-4e2b-40f4-a6a5-92159f676fa1","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"42e45434-60d2-4c4a-9a66-1cef6dbcd2c2","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"61a142f6-1406-4c71-b081-eb260a8f38db","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"8a089be7-b5eb-433a-bd47-b936cb7db53f","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"b682ec84-f8ab-4f6a-9290-e484bc8dfa2b","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"061b5eab-bb24-4565-92de-8f5298c59339","group":"spirit-aperitivo","parent":"d4","old":{},"change":{}},
{"id":"b4200688-6c02-4430-b0cb-910860a408bd","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"59c1775a-8d83-4b0a-9174-fcbb8ad27b08","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"0d358f53-78b8-426e-8cf7-dc97be92ba88","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"c551b6ce-7f85-45b5-a833-600fabd4731b","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"038fa232-d3b8-47fe-810c-e8fe19c165d7","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"36ed1f67-3f82-480d-bd30-e17cc54884d5","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"880354ba-c5cf-4394-bdc6-23a48273b9da","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"35f66c3d-1bcf-478c-94c6-de5aef5fe386","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"40146a78-9695-4d4c-bac1-fdee4c05a343","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"598f0137-ca39-4393-9171-4ff822e583bc","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"db9d5e65-4054-42c0-8708-04e16fb495ab","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"33127977-1ee8-4246-a49a-c013363c2975","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"21012297-573e-48b1-9047-03a4c950a60f","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"f96a9b51-996e-4c4d-a3bb-608548896252","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"dc6bf6ca-b2f0-469b-9e7b-d87f0805b9db","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"b453bc61-d262-418b-88fb-c0f13a496682","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"90385edc-1a26-49e9-ae8a-206ef8885b9e","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"8256f68a-893e-47de-8501-74f27b93748a","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"cd06852a-f3b7-42fd-bdcf-e2cd490ff8af","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"51adaeda-9da2-4304-9898-d7ab464d0223","group":"spirit-liqueur","parent":"d4","old":{},"change":{}},
{"id":"790db5f4-12cb-4f38-8e40-4a0346f8afaa","parent":"d5","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":2.5},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":3}],"price":2.5},"change":{"variants":[{"label":{"en":"Single","el":"Μονός","de":"Einfach","fr":"Simple","it":"Singolo"},"price":2.5},{"label":{"en":"Double","el":"Διπλός","de":"Doppelt","fr":"Double","it":"Doppio"},"price":3}],"price":2.5}},
{"id":"873de457-a88b-4343-833d-bf9a46ba1077","parent":"d5","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":2.5},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":3}],"price":2.5},"change":{"variants":[{"label":{"en":"Single","el":"Μονός","de":"Einfach","fr":"Simple","it":"Singolo"},"price":2.5},{"label":{"en":"Double","el":"Διπλός","de":"Doppelt","fr":"Double","it":"Doppio"},"price":3}],"price":2.5}},
{"id":"eb720f18-663e-4499-afda-f034af8f5c49","parent":"d5","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":3.5},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":4}],"price":3.5},"change":{"variants":[{"label":{"en":"Single","el":"Μονός","de":"Einfach","fr":"Simple","it":"Singolo"},"price":3.5},{"label":{"en":"Double","el":"Διπλός","de":"Doppelt","fr":"Double","it":"Doppio"},"price":4}],"price":3.5}},
{"id":"7885a9bd-b511-41f9-a150-3dcde31f0e3e","parent":"d6","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":3},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":3.5}],"price":3,"description":{"de":"Heiß","el":"Ζεστό","en":"Hot","fr":"Chaud","it":"Caldo"}},"change":{"variants":[{"label":{"en":"Hot","el":"Ζεστό","de":"Heiß","fr":"Chaud","it":"Caldo"},"price":3},{"label":{"en":"Lipton Ice Tea · Peach / Lemon","el":"Lipton Ice Tea · Ροδάκινο / Λεμόνι","de":"Eistee · Pfirsich / Zitrone","fr":"Thé glacé · Pêche / Citron","it":"Tè freddo · Pesca / Limone"},"price":3.5}],"price":3,"description":{}}},
{"id":"0f3f920e-35ca-46c7-b97e-d6bb2c8d642c","parent":"d6","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":5},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":6}],"price":5,"description":{"de":"Orange","el":"Πορτοκάλι","en":"Orange","fr":"Orange","it":"Arancia"}},"change":{"variants":[{"label":{"en":"Orange","el":"Πορτοκάλι","de":"Orange","fr":"Orange","it":"Arancia"},"price":5},{"label":{"en":"Mixed","el":"Ανάμεικτος","de":"Gemischt","fr":"Mélangé","it":"Misto"},"price":6}],"price":5,"description":{}}},
{"id":"2d391d96-c6d3-4043-86a6-042d44d8fd50","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Süßer Genuss","el":"Γλυκιά Απόλαυση","en":"Sweet Delight","fr":"Délice Sucré","it":"Dolce Delizia"}},"change":{"name":{"en":"All Day Choco · Sweet Delight","el":"All Day Choco · Γλυκιά Απόλαυση","de":"All Day Choco · Süßer Genuss","fr":"All Day Choco · Délice Sucré","it":"All Day Choco · Dolce Delizia"}}},
{"id":"fd3d0e79-571f-458f-a2a4-a5b43f56b23d","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Detox & Ausstrahlung","el":"Αποτοξίνωση & Λάμψη","en":"Detox & Glow","fr":"Détox & Éclat","it":"Disintossicante"}},"change":{"name":{"en":"Tropical Boost · Detox & Glow","el":"Tropical Boost · Αποτοξίνωση & Λάμψη","de":"Tropical Boost · Detox & Ausstrahlung","fr":"Tropical Boost · Détox & Éclat","it":"Tropical Boost · Disintossicante"}}},
{"id":"b670d78a-efaa-47ce-87eb-600b518f3d10","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Superfood & Energie","el":"Ενέργεια & Superfood","en":"Energy & Superfood","fr":"Super-aliment & Énergie","it":"Superfood & Energia"}},"change":{"name":{"en":"Green Energy · Energy & Superfood","el":"Green Energy · Ενέργεια & Superfood","de":"Green Energy · Superfood & Energie","fr":"Green Energy · Super-aliment & Énergie","it":"Green Energy · Superfood & Energia"}}},
{"id":"db63bce6-63ab-4355-9f03-8cd3c72e106d","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Fitness & Ballaststoffe","el":"Fitness & Ίνες","en":"Fitness & Fiber","fr":"Fitness & Fibres","it":"Fitness & Fibre"}},"change":{"name":{"en":"Fitness Delight · Fitness & Fiber","el":"Fitness Delight · Fitness & Ίνες","de":"Fitness Delight · Fitness & Ballaststoffe","fr":"Fitness Delight · Fitness & Fibres","it":"Fitness Delight · Fitness & Fibre"}}},
{"id":"3770acaf-fc16-40a5-80fd-f1f42fd222ee","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Hydratation","el":"Απόλυτη Ενυδάτωση","en":"Ultra Hydration","fr":"Hydratation Élevée","it":"Idratazione Profonda"}},"change":{"name":{"en":"Melon Splash · Ultra Hydration","el":"Melon Splash · Απόλυτη Ενυδάτωση","de":"Melon Splash · Hydratation","fr":"Melon Splash · Hydratation Élevée","it":"Melon Splash · Idratazione Profonda"}}},
{"id":"5bb837eb-cf64-460e-b0aa-795f9033f281","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Tropische Vibes","el":"Τροπική Αύρα","en":"Tropical Vibe","fr":"Ambiance Tropique","it":"Vibrazioni Tropicali"}},"change":{"name":{"en":"Vanilla Sunset · Tropical Vibe","el":"Vanilla Sunset · Τροπική Αύρα","de":"Vanilla Sunset · Tropische Vibes","fr":"Vanilla Sunset · Ambiance Tropique","it":"Vanilla Sunset · Vibrazioni Tropicali"}}},
{"id":"1f961a14-6c5e-4d4a-976f-62489196dcbb","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Antioxidantien-Boost","el":"Αντιοξειδωτικό","en":"Antioxidant Boost","fr":"Antioxydant Boost","it":"Antiossidante Boost"}},"change":{"name":{"en":"Berry Red · Antioxidant Boost","el":"Berry Red · Αντιοξειδωτικό","de":"Berry Red · Antioxidantien-Boost","fr":"Berry Red · Antioxydant Boost","it":"Berry Red · Antiossidante Boost"}}},
{"id":"d6c05c5d-b975-471f-9cbc-fe8eb4a587db","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Frisch & Kräuter","el":"Φρέσκα Βότανα","en":"Fresh & Herbal","fr":"Frais & Herbes","it":"Fresco & Erbaceo"}},"change":{"name":{"en":"Straw Basil · Fresh & Herbal","el":"Straw Basil · Φρέσκα Βότανα","de":"Straw Basil · Frisch & Kräuter","fr":"Straw Basil · Frais & Herbes","it":"Straw Basil · Fresco & Erbaceo"}}},
{"id":"53f082a2-6387-4c1b-a747-839b88abbaa4","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Proteintraum","el":"Υψηλή Πρωτεΐνη","en":"High Protein","fr":"Riche en Protéines","it":"Proteico"}},"change":{"name":{"en":"Peanut Butter Cake · High Protein","el":"Peanut Butter Cake · Υψηλή Πρωτεΐνη","de":"Peanut Butter Cake · Proteintraum","fr":"Peanut Butter Cake · Riche en Protéines","it":"Peanut Butter Cake · Proteico"}}},
{"id":"0d211c1e-7ad5-4c6b-90b2-834a27767b03","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Dessert-Stil","el":"Γεύση Γλυκού","en":"Dessert Style","fr":"Façon Dessert","it":"Stile Dessert"}},"change":{"name":{"en":"Berry Lime Pie · Dessert Style","el":"Berry Lime Pie · Γεύση Γλυκού","de":"Berry Lime Pie · Dessert-Stil","fr":"Berry Lime Pie · Façon Dessert","it":"Berry Lime Pie · Stile Dessert"}}},
{"id":"644a2d0f-ce35-4182-a474-be5a7e2459a6","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Kleine Sünde","el":"Γλυκιά Αμαρτία","en":"Cheat Day Sweet","fr":"Péché Mignon","it":"Peccato di Gola"}},"change":{"name":{"en":"Chocolate Cake · Cheat Day Sweet","el":"Chocolate Cake · Γλυκιά Αμαρτία","de":"Chocolate Cake · Kleine Sünde","fr":"Chocolate Cake · Péché Mignon","it":"Chocolate Cake · Peccato di Gola"}}},
{"id":"c2b65497-f39f-46bd-bfeb-a631db2af20a","group":"beverage-smoothies","parent":"d6","old":{"name":{"de":"Cremiger Genuss","el":"Κρεμώδης Απόλαυση","en":"Creamy Delight","fr":"Délice Crémeux","it":"Delizia Cremosa"}},"change":{"name":{"en":"Banoffee · Creamy Delight","el":"Banoffee · Κρεμώδης Απόλαυση","de":"Banoffee · Cremiger Genuss","fr":"Banoffee · Délice Crémeux","it":"Banoffee · Delizia Cremosa"}}},
{"id":"5d8860d9-51e8-464b-bbb0-d8ab96acd44e","parent":"d6","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":0.5},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":2}],"price":0.5},"change":{"variants":[{"label":{"en":"0.5 L"},"price":0.5},{"label":{"en":"1 L"},"price":2}],"price":0.5}},
{"id":"211da09d-a463-420b-9f85-c2ec47abe706","parent":"d6","old":{"variants":[{"label":{"el":"Κανονικό / 1η επιλογή","en":"Regular / Option 1"},"price":3.5},{"label":{"el":"Μεγάλο / Επιλογή 2","en":"Large / Option 2"},"price":5}],"price":3.5},"change":{"variants":[{"label":{"en":"0.5 L"},"price":3.5},{"label":{"en":"1 L"},"price":5}],"price":3.5}}],"inserts":[{"parent":"d1","group":"cocktail-signature","product":{"sort_order":1,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Schwarzer Rum • Limette • Ananassaft • Passionsfruchtpüree • Orgeat-Sirup • Angostura Bitters","el":"Μαύρο Ρούμι • Λάιμ • Χυμός Ανανά • Πουρές Φρούτων Πάθους • Σιρόπι Πικραμύγδαλο • Angostura Bitters","en":"Black Rum • Lime • Pineapple Juice • Passion Fruit Puree • Orgeat Syrup • Angostura Bitters","fr":"Rhum Brun • Lime • Jus d'Ananas • Purée de Fruits de la Passion • Sirop d'Orgeat • Angostura Bitters","it":"Rum Scuro • Lime • Succo d'Ananas • Purea di Frutto della Passione • Sciroppo d'Orzata • Angostura Bitters"},"extras":[],"allergens":[],"name":{"el":"BEHIND HER EYES","en":"BEHIND HER EYES"},"price":12,"taste":{"de":"SÜß & TROPISCH","el":"ΓΛΥΚΟ & ΤΡΟΠΙΚΟ","en":"SWEET & TROPICAL","fr":"DOUX & TROPICAL","it":"DOLCE & TROPICALE"},"icon_url":"behind_her_eyes.png","image_url":"spotlight_behind_her_eyes.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":2,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Tequila Blanco • Aperol • Agave • Limette • Grapefruit Bitters • Rosa Grapefruitsoda","el":"Τεκίλα Λευκή • Aperol • Αγαύη • Λάιμ • Grapefruit Bitters • Ροζ Σόδα Grapefruit","en":"Tequila Blanco • Aperol • Agave • Lime • Grapefruit Bitters • Pink Grapefruit Soda","fr":"Tequila Blanco • Aperol • Agave • Lime • Grapefruit Bitters • Soda de Pamplemousse Rose","it":"Tequila Blanco • Aperol • Agave • Lime • Grapefruit Bitters • Soda al Pompelmo Rosa"},"extras":[],"allergens":[],"name":{"el":"TRUTH OR DARE","en":"TRUTH OR DARE"},"price":10,"taste":{"de":"SÜß-BITTER & ZITRUSIG","el":"ΓΛΥΚΟΠΙΚΡΟ & ΚΙΤΡΩΔΕΣ","en":"BITTERSWEET & CITRUSY","fr":"AMER-DOUX & CITRONNÉ","it":"AMARO-DOLCE & AGRUMATO"},"icon_url":"truth_or_dare.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":3,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Gin • Limette • Rose • Mandarine • Bergamot Bitters","el":"Τζιν • Λάιμ • Τριαντάφυλλο • Μανταρίνι • Bitters Περγαμόντο","en":"Gin • Lime • Rose • Mandarin • Bergamot Bitters","fr":"Gin • Lime • Rose • Mandarine • Bergamot Bitters","it":"Gin • Lime • Rosa • Mandarino • Bergamot Bitters"},"extras":[],"allergens":[],"name":{"el":"WHITE O'HARA","en":"WHITE O'HARA"},"price":10,"taste":{"de":"BLUMIG & LEICHT","el":"ΑΝΘΙΚΟ & ΕΛΑΦΡΥ","en":"FLORAL & LIGHT","fr":"FLORAL & LÉGER","it":"FLOREALE & LEGGERO"},"icon_url":"white_ohara.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":4,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Wodka • Gesalzenes Karamell • Popcorn • Ananas","el":"Βότκα • Αλατισμένη Καραμέλα • Ποπκόρν • Ανανάς","en":"Vodka • Salted Caramel • Popcorn • Pineapple","fr":"Vodka • Caramel Salé • Popcorn • Ananas","it":"Vodka • Caramello Salato • Popcorn • Ananas"},"extras":[],"allergens":[],"name":{"el":"NETFLIX N' CHILL","en":"NETFLIX N' CHILL"},"price":11,"taste":{"de":"SÜß & CREMIG","el":"ΓΛΥΚΟ & ΚΡΕΜΩΔΕΣ","en":"SWEET & CREAMY","fr":"DOUX & CRÉMEUX","it":"DOLCE & CREMOSO"},"icon_url":"netflix_n_chill.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":5,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Gin • Kiwi • Gurke • Lavendel • Limette • Eiweiß • Sellerie Bitters","el":"Τζιν • Ακτινίδιο • Αγγούρι • Λεβάντα • Λάιμ • Ασπράδι Αυγού • Bitters Σέλινο","en":"Gin • Kiwi • Cucumber • Lavender • Lime • Egg White • Celery Bitters","fr":"Gin • Kiwi • Concombre • Lavande • Lime • Blanc d'Œuf • Céleri Bitters","it":"Gin • Kiwi • Cetriolo • Lavanda • Lime • Albume • Celery Bitters"},"extras":[],"allergens":[],"name":{"el":"NEW ZEALAND","en":"NEW ZEALAND"},"price":11,"taste":{"de":"FRISCH & BOTANISCH","el":"ΔΡΟΣΕΡΟ & ΒΟΤΑΝΙΚΟ","en":"FRESH & BOTANICAL","fr":"FRAIS & BOTANIQUE","it":"FRESCO & BOTANICO"},"icon_url":"new_zealand.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":6,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Bourbon Whiskey • Frischer Pfirsich • Tia Maria • Vanillesirup","el":"Ουίσκι Bourbon • Φρέσκο Ροδάκινο • Tia Maria • Σιρόπι Βανίλια","en":"Bourbon Whiskey • Fresh Peach • Tia Maria • Vanilla Syrup","fr":"Whiskey Bourbon • Pêche Fraîche • Tia Maria • Sirop de Vanille","it":"Bourbon Whiskey • Pesca Fresca • Tia Maria • Sciroppo di Vaniglia"},"extras":[],"allergens":[],"name":{"el":"LIGHT IT UP","en":"LIGHT IT UP"},"price":11,"taste":{"de":"REICH & RAUCHIG","el":"ΠΛΟΥΣΙΟ & ΚΑΠΝΙΣΤΟ","en":"RICH & SMOKY","fr":"RICHE & FUMÉ","it":"RICCO & AFFUMICATO"},"icon_url":"light_it_up.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":7,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Gin • Wassermelone • Limette • Agave • Honig","el":"Τζιν • Καρπούζι • Λάιμ • Αγαύη • Μέλι","en":"Gin • Watermelon • Lime • Agave • Honey","fr":"Gin • Pastèque • Lime • Agave • Miel","it":"Gin • Anguria • Lime • Agave • Miele"},"extras":[],"allergens":[],"name":{"el":"FEELS LIKE SUMMER","en":"FEELS LIKE SUMMER"},"price":11,"taste":{"de":"LEICHT & FRUCHTIG","el":"ΕΛΑΦΡΥ & ΦΡΟΥΤΩΔΕΣ","en":"LIGHT & FRUITY","fr":"LÉGER & FRUITÉ","it":"LEGGERO & FRUTTATO"},"icon_url":"feels_like_summer.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":8,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Schwarzer Rum • Tia Maria • Gesalzenes Karamell • Schokoladenkeks • Espresso • Schokoladen Bitters","el":"Μαύρο Ρούμι • Tia Maria • Αλατισμένη Καραμέλα • Μπισκότο Σοκολάτας • Espresso • Bitters Σοκολάτας","en":"Dark Rum • Tia Maria • Salted Caramel • Choco Cookie • Espresso • Choco Bitters","fr":"Rhum Brun • Tia Maria • Caramel Salé • Cookie au Chocolat • Espresso • Bitters au Chocolat","it":"Rum Scuro • Tia Maria • Caramello Salato • Biscotto al Cioccolato • Espresso • Choco Bitters"},"extras":[],"allergens":[],"name":{"el":"BITE MY COOKIE","en":"BITE MY COOKIE"},"price":12,"taste":{"de":"SÜß & DESSERT","el":"ΓΛΥΚΟ & ΕΠΙΔΟΡΠΙΟ","en":"SWEET DESSERT","fr":"DOUX DESSERT","it":"DOLCE DESSERT"},"icon_url":"bite_my_cookie.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":9,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Wodka • Chambord • Limette • Cranberry • Kaugummi • Eiweiß","el":"Βότκα • Chambord • Λάιμ • Cranberry • Τσιχλόφουσκα • Ασπράδι Αυγού","en":"Vodka • Chambord • Lime • Cranberry • Bubblegum • Egg White","fr":"Vodka • Chambord • Lime • Canneberge • Bubblegum • Blanc d'Œuf","it":"Vodka • Chambord • Lime • Mirtillo Rosso • Bubblegum • Albume"},"extras":[],"allergens":[],"name":{"el":"TEDDY BEAR","en":"TEDDY BEAR"},"price":11,"taste":{"de":"SÜß & SAMTIG","el":"ΓΛΥΚΟ & ΒΕΛΟΥΔΙΝΟ","en":"SWEET & VELVETY","fr":"DOUX & VELOUTÉ","it":"DOLCE & VELLUTATO"},"icon_url":"teddy_bear.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":10,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Wodka • Mastix • Limette • Kokos • Falernum • Minze","el":"Βότκα • Μαστίχα • Λάιμ • Καρύδα • Falernum • Δυόσμος","en":"Vodka • Masticha • Lime • Coconut • Falernum • Mint","fr":"Vodka • Mastiha • Lime • Noix de Coco • Falernum • Menthe","it":"Vodka • Mastiha • Lime • Cocco • Falernum • Menta"},"extras":[],"allergens":[],"name":{"el":"MASTIHA-RI","en":"MASTIHA-RI"},"price":11,"taste":{"de":"AROMATISCH & ERFRISCHEND","el":"ΑΡΩΜΑΤΙΚΟ & ΔΡΟΣΕΡΟ","en":"AROMATIC & REFRESHING","fr":"AROMATIQUE & RAFRAÎCHISSANT","it":"AROMATICO & RINFRESCANTE"},"icon_url":"mastiha-ri.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":11,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"de":"Tequila Blanco • Limette • Italicus • Ananas • Passionsfrucht • Chili • Tabasco","el":"Τεκίλα Λευκή • Λάιμ • Italicus • Ανανάς • Φρούτα του Πάθους • Τσίλι • Tabasco","en":"Tequila Blanco • Lime • Italicus • Pineapple • Passion Fruit • Chili • Tabasco","fr":"Tequila Blanco • Lime • Italicus • Ananas • Fruits de la Passion • Chili • Tabasco","it":"Tequila Blanco • Lime • Italicus • Ananas • Frutto della Passione • Peperoncino • Tabasco"},"extras":[],"allergens":[],"name":{"el":"SPICY GENTLEMAN","en":"SPICY GENTLEMAN"},"price":11,"taste":{"de":"WÜΡΖΙΓ & EXOTISCH","el":"ΠΙΚΑΝΤΙΚΟ & ΕΞΩΤΙΚΟ","en":"SPICY & EXOTIC","fr":"ÉPICÉ & EXOTIQUE","it":"SPEZIATO & ESOTICO"},"icon_url":"spicy_gentleman.png"}},
{"parent":"d1","group":"cocktail-signature","product":{"sort_order":12,"is_visible":false,"is_sold_out":false,"variants":[],"badges":[],"description":{"en":"Midori • Aperol • Lime • Sugar • Orange Bitters","el":"Midori • Aperol • Λάιμ • Ζάχαρη • Bitters Πορτοκάλι","de":"Midori • Aperol • Limette • Zucker • Orangen Bitter"},"extras":[],"allergens":[],"name":{"en":"50 SHADES OF GREEN","el":"50 SHADES OF GREEN"},"taste":{"en":"FRESH & BALANCED","el":"ΔΡΟΣΕΡΟ & ΙΣΟΡΡΟΠΗΜΕΝΟ","de":"FRISCH & AUSGEWOGEN"},"price":10,"icon_url":"50_shades_of_green.png"}},
{"parent":"d4","group":"spirit-greek","product":{"sort_order":13,"is_visible":true,"is_sold_out":false,"variants":[{"icon":"fa-wine-glass","label":{"de":"Glas","el":"Ποτήρι","en":"Glass","fr":"Verre","it":"Calice"},"price":4.5},{"icon":"fa-wine-bottle","label":{"de":"Flasche","el":"Μπουκάλι","en":"Bottle","fr":"Bouteille","it":"Bottiglia"},"price":10}],"badges":[],"description":{},"extras":[],"allergens":[],"name":{"en":"Ouzo","el":"Ούζο","de":"Ouzo","fr":"Ouzo","it":"Ouzo"},"price":4.5}},
{"parent":"d4","group":"spirit-greek","product":{"sort_order":14,"is_visible":true,"is_sold_out":false,"variants":[{"icon":"fa-wine-glass","label":{"de":"Glas","el":"Ποτήρι","en":"Glass","fr":"Verre","it":"Calice"},"price":4.5},{"icon":"fa-wine-bottle","label":{"de":"Flasche","el":"Μπουκάλι","en":"Bottle","fr":"Bouteille","it":"Bottiglia"},"price":10}],"badges":[],"description":{},"extras":[],"allergens":[],"name":{"en":"Tsipouro","el":"Τσίπουρο","de":"Tsipouro","fr":"Tsipouro","it":"Tsipouro"},"price":4.5}},
{"parent":"d4","group":"spirit-greek","product":{"sort_order":15,"is_visible":true,"is_sold_out":false,"variants":[{"icon":"fa-wine-glass","label":{"de":"Glas","el":"Ποτήρι","en":"Glass","fr":"Verre","it":"Calice"},"price":4.5},{"icon":"fa-wine-bottle","label":{"de":"Flasche","el":"Μπουκάλι","en":"Bottle","fr":"Bouteille","it":"Bottiglia"},"price":10}],"badges":[],"description":{},"extras":[],"allergens":[],"name":{"en":"Retsina","el":"Ρετσίνα","de":"Retsina","fr":"Retsina","it":"Retsina"},"price":4.5}},
{"parent":"d6","group":"gourmet-chocolate","product":{"sort_order":16,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"en":"Served Hot or Iced","el":"Σερβίρεται Ζεστή ή Κρύα","de":"Warm oder Kalt serviert","fr":"Servi Chaud ou Glacé","it":"Servito Caldo o Freddo"},"extras":[],"allergens":[],"name":{"en":"Chocolate Drink","el":"Σοκολάτα Ρόφημα","de":"Schokoladengetränk","fr":"Boisson au Chocolat","it":"Bevanda al Cioccolato"},"price":4.5}},
{"parent":"d6","group":"gourmet-chocolate","product":{"sort_order":17,"is_visible":true,"is_sold_out":false,"variants":[],"badges":[],"description":{"en":"Topped with rich whipped cream (Hot / Iced)","el":"Με πλούσια σαντιγί (Ζεστή / Κρύα)","de":"Mit cremigem Schlagobers (Warm / Kalt)","fr":"Nappé de crème fouettée onctueuse (Chaud / Glacé)","it":"Con panna montata vellutata (Calda / Fredda)"},"extras":[],"allergens":[],"name":{"en":"Chocolate Viennois","el":"Σοκολάτα Βιεννουά","de":"Schokolade Wiener Art","fr":"Chocolat Viennois","it":"Cioccolato Viennese"},"price":5}}],"extras":{"cat-mains":[{"label":{"en":"All our main dishes are served with french fries, rice, and pita bread.","el":"Όλα τα πιάτα μας συνοδεύονται από πατάτες, ρύζι και πίτες.","de":"Alle Hauptgerichte werden mit Pommes frites, Reis und Fladenbrot serviert.","fr":"Tous nos plats sont accompagnés de frites, riz et pains pita.","it":"Tutti i nostri piatti sono accompagnati da patatine, riso e pane pita."},"price":0},{"label":{"en":"Add a sauce of your choice: à la crème, cacciatore, mustard sauce.","el":"Προσθέστε σάλτσα επιλογής σας: αλά κρεμ, κατσατόρε, σάλτσα μουστάρδας.","de":"Sauce nach Wahl hinzufügen: à la crème, Cacciatore, Senfsauce.","fr":"Ajoutez une sauce au choix : à la crème, cacciatore, sauce moutarde.","it":"Aggiungi una salsa a scelta: alla panna, cacciatore, salsa alla senape."},"price":2.5}],"cat-psomakia":[{"label":{"en":"Fries","el":"Πατάτα","de":"Pommes","fr":"Frites","it":"Patatine"},"price":0},{"label":{"en":"Tomato","el":"Ντομάτα","de":"Tomate","fr":"Tomate","it":"Pomodoro"},"price":0},{"label":{"en":"Onion","el":"Κρεμμύδι","de":"Zwiebel","fr":"Oignon","it":"Cipolla"},"price":0},{"label":{"en":"Tzatziki","el":"Τζατζίκι","de":"Tzatziki","fr":"Tzatziki","it":"Tzatziki"},"price":0},{"label":{"en":"Tyrokafteri","el":"Τυροκαυτερή","de":"Tyrokafteri","fr":"Tyrokafteri","it":"Crema Piccante"},"price":0},{"label":{"en":"Sauce","el":"Σως","de":"Sauce","fr":"Sauce","it":"Salsa"},"price":0}]},"syrup":[{"label":{"en":"Vanilla","el":"Βανίλια","de":"Vanille","fr":"Vanille","it":"Vaniglia"},"price":0.5},{"label":{"en":"Caramel","el":"Καραμέλα","de":"Karamell","fr":"Caramel","it":"Caramello"},"price":0.5},{"label":{"en":"Hazelnut","el":"Φουντούκι","de":"Haselnuss","fr":"Noisette","it":"Nocciola"},"price":0.5},{"label":{"en":"Lime","el":"Λάιμ","de":"Limette","fr":"Lime","it":"Lime"},"price":0.5}]}
$catalog$;
  menu saloon.collections;
  doc jsonb; cats jsonb; groups_json jsonb; products jsonb;
  rule jsonb; row_data jsonb; proposed jsonb; field text; parent_id text; group_id text;
  ids jsonb; group_ids jsonb := '{}'; updates jsonb; edits jsonb;
  idx integer; before_count integer; found_count integer; remaining integer;
begin
  select * into menu from saloon.collections where id=target for update;
  if not found or target is distinct from saloon.active_id() then
    raise exception 'Wrong project or active menu. No changes applied.';
  end if;
  doc:=menu.draft;
  if doc->>'catalog_reconciliation'='live-20261221' then
    raise notice 'This draft already contains the catalog update.';
    return;
  end if;
  cats:=doc->'categories'; groups_json:=doc->'subcategories'; products:=doc->'items';
  before_count:=jsonb_array_length(products);
  select jsonb_object_agg(c->>'slug',c->>'id') into ids from jsonb_array_elements(cats) c;
  if not coalesce(ids ?& array['s_temp','d1','d2','d3','d4','d5','d6'],false) or before_count<235 then
    raise exception 'This is not the expected menu. Review the draft first.';
  end if;
  if exists(select from jsonb_array_elements(menu.published->'items') p
    where not exists(select from jsonb_array_elements(products) i where i->>'id'=p->>'id')) then
    raise exception 'Draft has removed or replaced published items. Review these edits before merging.';
  end if;
  select jsonb_object_agg(r->>'id',r) into updates from jsonb_array_elements(patch->'updates') r;
  select count(*) into found_count from jsonb_array_elements(products) p where updates ? (p->>'id');
  if found_count<>jsonb_array_length(patch->'updates') then
    raise exception 'Product IDs differ from the compared menu. No changes applied.';
  end if;
  -- The original seed disabled the cocktails tab. Restore it only on a pre-V5 draft.
  select jsonb_agg(case
    when c->>'slug'='d1' and not (doc ? 'catalog_version') then c||'{"is_visible":true}'::jsonb
    when c->>'slug'='d5' and coalesce(c->'extras','[]')='[]'::jsonb then c||jsonb_build_object('extras',patch->'syrup')
    else c end order by n) into cats from jsonb_array_elements(cats) with ordinality t(c,n);

  for rule in select value from jsonb_array_elements(patch->'sections') loop
    parent_id:=ids->>(rule->>'parent');
    select count(*),min(n::int)-1 into found_count,idx from jsonb_array_elements(groups_json) with ordinality t(s,n)
      where s->>'slug'=rule->>'slug' or (s->>'category_id'=parent_id and lower(trim(s#>>'{name,en}'))=lower(rule#>>'{name,en}'));
    if found_count>1 then raise exception 'Ambiguous section %',rule->>'slug'; end if;
    if found_count=0 then
      groups_json:=groups_json||jsonb_build_array((rule-'parent')||jsonb_build_object('category_id',parent_id,'id',gen_random_uuid()));
    else
      row_data:=groups_json->idx;
      if row_data->>'category_id'<>parent_id then raise exception 'Conflicting section %',rule->>'slug'; end if;
      if rule->>'layout'='spirits' or coalesce(row_data->>'layout','')='' then
        row_data:=row_data||jsonb_build_object('layout',rule->>'layout');
      end if;
      if coalesce(row_data->'extras','[]')='[]'::jsonb then row_data:=row_data||jsonb_build_object('extras',rule->'extras'); end if;
      groups_json:=jsonb_set(groups_json,array[idx::text],row_data);
    end if;
    group_ids:=group_ids||jsonb_build_object(rule->>'slug',(groups_json->coalesce(idx,-1))->>'id');
  end loop;
  select jsonb_agg(case when (patch->'extras') ? (s->>'slug') and coalesce(s->'extras','[]')='[]'::jsonb
    then s||jsonb_build_object('extras',patch->'extras'->(s->>'slug')) else s end order by n)
    into groups_json from jsonb_array_elements(groups_json) with ordinality t(s,n);
  -- Match existing products by UUID, never by similar names (e.g. the three Paraga wines).
  proposed:='[]';
  for row_data in select value from jsonb_array_elements(products) loop
    rule:=updates->(row_data->>'id');
    if rule is not null and row_data->>'category_id'=ids->>(rule->>'parent') then
      group_id:=group_ids->>(rule->>'group');
      if group_id is not null and row_data->>'subcategory_id' is null then
        row_data:=row_data||jsonb_build_object('subcategory_id',group_id);
      end if;
      edits:=rule->'change';
      -- Keep the complete price/size pair whenever either part has been customized.
      if edits ? 'variants' and (row_data->'variants' is distinct from rule#>'{old,variants}'
        or row_data->'price' is distinct from rule#>'{old,price}') then
        edits:=edits-'variants'-'price'-'description';
      end if;
      for field in select jsonb_object_keys(edits) loop
        if row_data->field is not distinct from rule->'old'->field then
          row_data:=jsonb_set(row_data,array[field],edits->field);
        end if;
      end loop;
    end if;
    proposed:=proposed||jsonb_build_array(row_data);
  end loop;
  products:=proposed;
  -- New rows and the signature cards already provisioned by V5.
  for rule in select value from jsonb_array_elements(patch->'inserts') loop
    parent_id:=ids->>(rule->>'parent'); group_id:=group_ids->>(rule->>'group');
    proposed:=rule->'product';
    if group_id is null then raise exception 'Missing group %',rule->>'group'; end if;
    select count(*),min(n::int)-1 into found_count,idx from jsonb_array_elements(products) with ordinality t(i,n)
      where i->>'category_id'=parent_id and (lower(trim(i#>>'{name,en}'))=lower(proposed#>>'{name,en}')
        or (proposed->>'icon_url' is not null and proposed->>'icon_url'=i->>'icon_url'));
    if found_count>1 then raise exception 'Ambiguous item %',proposed#>>'{name,en}'; end if;
    if found_count=0 then
      products:=products||jsonb_build_array(proposed||jsonb_build_object('id',gen_random_uuid(),
        'category_id',parent_id,'subcategory_id',group_id));
    elsif products->idx->>'subcategory_id' is null then
      products:=jsonb_set(products,array[idx::text,'subcategory_id'],to_jsonb(group_id));
    end if;
  end loop;
  select count(*) into remaining from jsonb_array_elements(products) i where i->>'category_id'=ids->>'d4'
    and i->>'subcategory_id' is null;
  if remaining>0 then raise notice '% custom spirits need manual grouping',remaining; end if;
  doc:=doc||jsonb_build_object('categories',cats,'subcategories',groups_json,'items',products,
    'catalog_version',5,'catalog_reconciliation','live-20261221');
  insert into saloon.history(collection,snapshot,note) values(target,menu.draft,'Before live menu reconciliation');
  update saloon.collections set draft=doc,revision=revision+1,updated=now() where id=target;
end $sync$;
commit;

select name,revision,jsonb_array_length(published->'items') published_products,
  jsonb_array_length(draft->'items') draft_products,
  (select count(*) from jsonb_array_elements(draft->'subcategories') s where s->>'layout'='spirits') spirit_groups,
  (select count(*) from jsonb_array_elements(draft->'items') i where i->>'is_visible'='false') hidden_products
from saloon.collections where id='bc56bb4c-9a6b-4062-82cd-fcbd57476f81';
