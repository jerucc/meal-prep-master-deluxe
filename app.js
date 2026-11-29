const EXTRA_RECIPES = [
    {
      id: "r7",
      title: {
        en: "Lemon Herb Baked Salmon & Asparagus",
        de: "Zitronen-Kräuter-Lachs mit Spargel",
        fr: "Saumon rôti au citron, herbes et asperges",
        it: "Salmone al forno con limone, erbe e asparagi",
        tr: "Limonlu Otlu Fırında Somon ve Kuşkonmaz",
        ar: "سلمون مشوي بالليمون والأعشاب مع الهليون"
      },
      emoji: "🐟",
      time: 20,
      kcal: 510,
      cat: "Mediterranean",
      diet: ["Gluten-free", "Low-carb"],
      isSuggestion: false,
      ingredients: ["Salmon", "Asparagus", "Lemon", "Olive oil", "Garlic"],
      macros: { protein: "38.4g", carbs: "9.2g", fat: "34.6g" },
      steps: {
        de: [
          "Backofen auf 200 °C Ober-/Unterhitze vorheizen und ein Backblech mit Backpapier auslegen.",
          "Spargelenden holzig abschneiden, mit Olivenöl, Salz, Pfeffer und gehacktem Knoblauch mischen und auf dem Blech verteilen.",
          "Lachsfilets danebenlegen, mit Zitronensaft beträufeln und mit Kräutern sowie Zitronenscheiben belegen.",
          "12–15 Minuten backen, bis der Lachs saftig und gar ist, und sofort servieren."
        ],
        en: [
          "Preheat the oven to 200°C (400°F) and line a baking sheet with parchment paper.",
          "Trim woody asparagus ends, toss with olive oil, salt, pepper, and minced garlic, and spread on the sheet.",
          "Place salmon fillets beside the asparagus, drizzle with lemon juice, and top with herbs and lemon slices.",
          "Bake for 12–15 minutes until the salmon flakes easily and serve warm."
        ],
        fr: [
          "Préchauffez le four à 200 °C et tapissez une plaque de papier cuisson.",
          "Coupez le bout des asperges, mélangez-les avec huile d'olive, sel, poivre et ail haché puis étalez-les.",
          "Déposez les pavés de saumon, arrosez de jus de citron et garnissez d'herbes et de rondelles de citron.",
          "Enfournez 12–15 minutes jusqu'à ce que le saumon soit tendre."
        ],
        it: [
          "Preriscalda il forno a 200 °C e rivesti una teglia con carta forno.",
          "Elimina la parte finale degli asparagi, condiscili con olio d'oliva, sale, pepe e aglio tritato e disponili sulla teglia.",
          "Adagia i filetti di salmone, irrora con succo di limone e completa con erbe e fettine di limone.",
          "Cuoci in forno per 12–15 minuti finché il salmone risulta morbido."
        ],
        tr: [
          "Fırını 200 °C'ye ısıtın ve tepsiye yağlı kağıt serin.",
          "Kuşkonmazların sert uçlarını kesip zeytinyağı, tuz, karabiber ve kıyılmış sarımsakla harmanlayın.",
          "Somonları yanına yerleştirip limon suyu gezdirin, ot ve limon dilimleri ekleyin.",
          "12–15 dakika pişirip sıcak servis edin."
        ],
        ar: [
          "سخّن الفرن على حرارة 200 درجة مئوية وجهّز صينية بورق الزبدة.",
          "اقطع أطراف الهليون القاسية وتبّله بزيت الزيتون والملح والفلفل والثوم المفروم ثم وزّعه في الصينية.",
          "ضع شرائح السلمون بجانبه، وأضف عصير الليمون والأعشاب وشرائح الليمون.",
          "اخبزه لمدة 12–15 دقيقة حتى ينضج السلمون ويصبح طرياً وقدّمه ساخناً."
        ]
      }
    },
    {
      id: "r8",
      title: {
        en: "Smoky Lentil & Sweet Potato Skillet",
        de: "Rauchige Linsen-Süßkartoffel-Pfanne",
        fr: "Poêlée fumée aux lentilles et patate douce",
        it: "Padella affumicata di lenticchie e patata dolce",
        tr: "İsli Mercimek ve Tatlı Patates Tavası",
        ar: "مقلاة العدس والبطاطا الحلوة المدخنة"
      },
      emoji: "🍠",
      time: 25,
      kcal: 445,
      cat: "Quick & easy",
      diet: ["Vegan", "Gluten-free"],
      isSuggestion: false,
      ingredients: ["Lentils", "Sweet potato", "Tomatoes", "Onion", "Olive oil"],
      macros: { protein: "18.5g", carbs: "64.0g", fat: "11.4g" },
      steps: {
        de: [
          "Süßkartoffel schälen und in kleine Würfel schneiden; Zwiebel fein würfeln.",
          "Zwiebel und Süßkartoffelwürfel in einer Pfanne mit Olivenöl 5–6 Minuten anbraten.",
          "Linsen und Tomaten zugeben, leicht salzen und bei mittlerer Hitze 12–15 Minuten köcheln lassen, bis alles weich ist.",
          "Nach Bedarf einen Schuss Wasser ergänzen, abschmecken und warm genießen."
        ],
        en: [
          "Peel and dice the sweet potato into small cubes; finely dice the onion.",
          "Sauté onion and sweet potato cubes in olive oil for 5–6 minutes until lightly browned.",
          "Stir in lentils and tomatoes, season lightly, and simmer gently for 12–15 minutes until tender.",
          "Add a splash of water if needed, adjust seasoning, and serve warm."
        ],
        fr: [
          "Épluchez et coupez la patate douce en petits dés ; émincez l'oignon.",
          "Faites revenir l'oignon et la patate douce dans l'huile d'olive pendant 5–6 minutes.",
          "Ajoutez lentilles et tomates, salez légèrement et laissez mijoter 12–15 minutes.",
          "Ajoutez un peu d'eau si nécessaire, rectifiez l'assaisonnement et servez."
        ],
        it: [
          "Sbuccia e taglia la patata dolce a cubetti; trita la cipolla.",
          "Rosola cipolla e patata dolce in olio d'oliva per 5–6 minuti.",
          "Unisci lenticchie e pomodori, regola di sale e cuoci dolcemente per 12–15 minuti.",
          "Aggiungi un goccio d'acqua se serve, aggiusta di sapore e servi caldo."
        ],
        tr: [
          "Tatlı patatesi soyup küçük küpler halinde, soğanı ise ince doğrayın.",
          "Soğan ve tatlı patatesleri zeytinyağında 5–6 dakika kavurun.",
          "Mercimek ve domatesleri ekleyip biraz tuzla 12–15 dakika yumuşayana kadar pişirin.",
          "Gerekirse biraz su ekleyip tatlandırarak sıcak servis edin."
        ],
        ar: [
          "قشّر البطاطا الحلوة وقطّعها مكعبات صغيرة، وافرم البصل.",
          "شوّح البصل ومكعبات البطاطا الحلوة في زيت الزيتون لمدة 5–6 دقائق.",
          "أضف العدس والطماطم وتبّل بقليل من الملح واتركه يغلي برفق 12–15 دقيقة حتى ينضج.",
          "أضف قليلاً من الماء عند الحاجة، واضبط التوابل وقدّمه ساخناً."
        ]
      }
    },
    {
      id: "r9",
      title: {
        en: "Crispy Tofu & Broccoli Teriyaki Bowl",
        de: "Knusprige Tofu-Brokkoli-Teriyaki-Bowl",
        fr: "Bol teriyaki au tofu croustillant et brocoli",
        it: "Bowl teriyaki con tofu croccante e broccoli",
        tr: "Çıtır Tofu ve Brokoli Teriyaki Kasesi",
        ar: "وعاء توفو مقرمش وبروكلي بصلصة الترياكي"
      },
      emoji: "🥦",
      time: 20,
      kcal: 460,
      cat: "Asian",
      diet: ["Vegan"],
      isSuggestion: false,
      ingredients: ["Tofu", "Broccoli", "Rice", "Soy sauce", "Ginger"],
      macros: { protein: "24.8g", carbs: "52.0g", fat: "16.2g" },
      steps: {
        de: [
          "Reis kochen und Brokkoli in kleine Röschen teilen; Tofu trocken tupfen und würfeln.",
          "Tofuwürfel in einer Pfanne mit wenig Öl rundherum knusprig anbraten und kurz herausnehmen.",
          "Brokkoli und geriebenen Ingwer 3–4 Minuten anbraten, dann Tofu und Sojasoße zugeben.",
          "Kurz glänzend einkochen lassen und über dem Reis anrichten."
        ],
        en: [
          "Cook rice, break broccoli into small florets, and pat tofu dry before cubing.",
          "Pan-sear tofu cubes in a little oil until crispy on all sides, then set aside briefly.",
          "Stir-fry broccoli and grated ginger for 3–4 minutes, then return tofu and add soy sauce.",
          "Simmer briefly until glossy and serve over cooked rice."
        ],
        fr: [
          "Cuisez le riz, détaillez le brocoli en fleurettes et coupez le tofu en dés après l'avoir épongé.",
          "Faites dorer les dés de tofu dans un peu d'huile jusqu'à ce qu'ils soient croustillants.",
          "F
