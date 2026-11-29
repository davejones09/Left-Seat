/* Left Seat – Stammdaten: Flughäfen, Flugzeuge, Kunden.
   Flughafen: ICAO|Name|Ort|Breite|Länge|Piste m|Größe 1-4|Tags (h Hub, c Stadt, r Urlaub, i Insel, m Berge)|Qualifikation */
const AP_RAW=`
EDDF|Frankfurt|Frankfurt|50.033|8.570|4000|4|hc|
EDDM|München|München|48.354|11.786|4000|4|hc|
EDDB|Berlin Brandenburg|Berlin|52.362|13.500|4000|3|hc|
EDDH|Hamburg|Hamburg|53.630|9.988|3666|3|c|
EDDL|Düsseldorf|Düsseldorf|51.289|6.767|3000|3|c|
EDDK|Köln/Bonn|Köln|50.866|7.143|3815|3|c|
EDDS|Stuttgart|Stuttgart|48.690|9.222|3345|3|c|
EDDN|Nürnberg|Nürnberg|49.499|11.078|2700|2|c|
EDDC|Dresden|Dresden|51.133|13.767|2850|2|c|
EDDP|Leipzig/Halle|Leipzig|51.424|12.236|3600|2|c|
EDDE|Erfurt-Weimar|Erfurt|50.980|10.958|2600|1|c|
EDDV|Hannover|Hannover|52.461|9.685|3800|2|c|
EDDW|Bremen|Bremen|53.047|8.787|2034|2|c|
EDDG|Münster/Osnabrück|Münster|52.135|7.685|2170|1|c|
EDLP|Paderborn/Lippstadt|Paderborn|51.614|8.616|2180|1|c|
EDLW|Dortmund|Dortmund|51.518|7.612|2000|1|c|
EDSB|Karlsruhe/Baden-Baden|Baden-Baden|48.779|8.080|3000|1|c|
EDNY|Friedrichshafen|Friedrichshafen|47.671|9.511|2356|1|cr|
EDJA|Memmingen|Memmingen|47.989|10.239|2981|1|c|
EDDR|Saarbrücken|Saarbrücken|49.215|7.110|2000|1|c|
ETNL|Rostock-Laage|Rostock|53.918|12.278|2500|1|c|
EDLV|Weeze|Weeze|51.602|6.142|2440|1|c|
EDFH|Frankfurt-Hahn|Hahn|49.949|7.264|3800|1|c|
EDHL|Lübeck|Lübeck|53.805|10.719|2102|1|c|
EDMA|Augsburg|Augsburg|48.425|10.932|1600|1|c|
EDQM|Hof-Plauen|Hof|50.289|11.856|2480|1|c|
EDMO|Oberpfaffenhofen|München-West|48.081|11.283|2286|1|c|
EDFE|Egelsbach|Frankfurt-Egelsbach|49.961|8.641|1400|1|c|
EDGS|Siegerland|Siegen|50.708|8.083|1620|1|c|
EDVK|Kassel-Calden|Kassel|51.408|9.378|2500|1|c|
EDFM|Mannheim|Mannheim|49.473|8.514|1066|1|c|
EDXW|Sylt|Westerland|54.913|8.340|2120|1|ri|
LOWW|Schwechat|Wien|48.110|16.570|3600|3|hc|
LOWS|Salzburg|Salzburg|47.793|13.004|2750|2|cm|
LOWI|Innsbruck|Innsbruck|47.260|11.344|2000|2|m|mtn
LOWG|Graz|Graz|46.991|15.440|3000|1|c|
LOWL|Linz|Linz|48.233|14.188|3000|1|c|
LOWK|Klagenfurt|Klagenfurt|46.643|14.338|2720|1|cr|
LSZH|Zürich|Zürich|47.465|8.549|3700|3|hc|
LSGG|Genf|Genf|46.238|6.109|3900|3|hc|
LFSB|Basel-Mulhouse|Basel|47.590|7.529|3900|2|c|
LSZB|Bern-Belp|Bern|46.914|7.499|1730|1|c|
LSZA|Lugano|Lugano|46.004|8.911|1350|1|cr|mtn steep
LSZS|Samedan|St. Moritz|46.534|9.884|1800|1|mr|mtn
LSGS|Sion|Sion/Verbier|46.219|7.327|2000|1|m|mtn
LFPG|Charles de Gaulle|Paris|49.010|2.548|4200|4|hc|
LFPO|Orly|Paris-Orly|48.723|2.379|3650|3|c|
LFPB|Le Bourget|Paris-Le Bourget|48.969|2.441|3000|1|hc|
LFMN|Côte d'Azur|Nizza|43.658|7.216|2960|3|rc|
LFMD|Mandelieu|Cannes|43.542|6.953|1600|1|r|
LFML|Provence|Marseille|43.437|5.215|3500|2|c|
LFLL|Saint-Exupéry|Lyon|45.726|5.091|4000|2|c|
LFBO|Blagnac|Toulouse|43.629|1.364|3500|2|c|
LFBD|Mérignac|Bordeaux|44.828|-0.715|3100|2|c|
LFRS|Atlantique|Nantes|47.153|-1.611|2900|2|c|
LFST|Entzheim|Straßburg|48.538|7.628|2400|1|c|
LFQQ|Lesquin|Lille|50.562|3.089|2825|1|c|
LFMT|Méditerranée|Montpellier|43.576|3.963|2600|1|c|
LFLS|Isère|Grenoble|45.363|5.329|3050|1|m|
LFLB|Chambéry|Chambéry (Ski)|45.638|5.880|2020|1|m|mtn
LFKJ|Napoléon Bonaparte|Ajaccio|41.924|8.802|2400|1|ri|
LFKB|Poretta|Bastia|42.553|9.484|2520|1|ri|
EHAM|Schiphol|Amsterdam|52.309|4.764|3800|4|hc|
EHRD|Rotterdam|Rotterdam|51.957|4.437|2200|1|c|
EHEH|Eindhoven|Eindhoven|51.450|5.374|3000|1|c|
EBBR|Zaventem|Brüssel|50.901|4.484|3600|3|c|
EBAW|Antwerpen|Antwerpen|51.189|4.460|1510|1|c|
ELLX|Findel|Luxemburg|49.626|6.212|4000|2|c|
EGLL|Heathrow|London|51.470|-0.454|3900|4|hc|
EGKK|Gatwick|London-Gatwick|51.148|-0.190|3316|3|c|
EGSS|Stansted|London-Stansted|51.885|0.235|3048|2|c|
EGLF|Farnborough|London-Farnborough|51.276|-0.776|2440|1|hc|
EGGW|Luton|London-Luton|51.875|-0.368|2160|2|c|
EGLC|London City|London City|51.505|0.055|1508|1|c|steep
EGCC|Manchester|Manchester|53.354|-2.275|3050|3|c|
EGBB|Birmingham|Birmingham|52.454|-1.748|3052|2|c|
EGPH|Edinburgh|Edinburgh|55.950|-3.373|2556|2|c|
EGPF|Glasgow|Glasgow|55.872|-4.433|2665|2|c|
EGGD|Bristol|Bristol|51.383|-2.719|2011|1|c|
EGNT|Newcastle|Newcastle|55.038|-1.692|2332|1|c|
EGAA|Belfast|Belfast|54.658|-6.216|2780|1|c|
EGJJ|Jersey|Jersey|49.208|-2.196|1706|1|ri|
EIDW|Dublin|Dublin|53.421|-6.270|3110|3|c|
EINN|Shannon|Shannon|52.702|-8.925|3199|1|c|
EICK|Cork|Cork|51.841|-8.491|2133|1|c|
EKCH|Kastrup|Kopenhagen|55.618|12.656|3600|3|hc|
EKBI|Billund|Billund|55.740|9.152|3100|1|c|
EKVG|Vágar|Färöer|62.064|-7.277|1799|1|i|
ESSA|Arlanda|Stockholm|59.652|17.919|3300|3|hc|
ESGG|Landvetter|Göteborg|57.663|12.280|3299|2|c|
ENGM|Gardermoen|Oslo|60.194|11.100|3600|3|hc|
ENBR|Flesland|Bergen|60.294|5.218|2990|2|c|
ENTC|Tromsø|Tromsø|69.683|18.919|2447|1|cm|
EFHK|Vantaa|Helsinki|60.317|24.963|3500|3|hc|
EFRO|Rovaniemi|Rovaniemi (Lappland)|66.565|25.830|3000|1|rm|
BIKF|Keflavík|Reykjavík|63.985|-22.605|3054|2|c|
LEMD|Barajas|Madrid|40.472|-3.561|4100|4|hc|
LEBL|El Prat|Barcelona|41.297|2.078|3350|3|cr|
LEPA|Son Sant Joan|Mallorca|39.552|2.739|3270|3|ri|
LEIB|Ibiza|Ibiza|38.873|1.373|2800|2|ri|
LEMH|Menorca|Menorca|39.863|4.219|2550|1|ri|
LEMG|Málaga|Málaga/Marbella|36.675|-4.499|3200|3|r|
LEAL|Alicante|Alicante|38.282|-0.558|3000|2|r|
LEVC|Valencia|Valencia|39.489|-0.482|3215|2|c|
LEZL|San Pablo|Sevilla|37.418|-5.893|3360|2|c|
LEBB|Bilbao|Bilbao|43.301|-2.911|2600|1|c|
GCLP|Gran Canaria|Gran Canaria|27.932|-15.387|3100|2|ri|
GCTS|Teneriffa Süd|Teneriffa|28.044|-16.573|3200|2|ri|
GCRR|Lanzarote|Lanzarote|28.946|-13.605|2400|1|ri|
GCFV|Fuerteventura|Fuerteventura|28.453|-13.864|3400|1|ri|
LPPT|Humberto Delgado|Lissabon|38.781|-9.136|3800|3|hc|
LPPR|Francisco Sá Carneiro|Porto|41.248|-8.681|3480|2|c|
LPFR|Faro|Algarve|37.014|-7.966|2490|2|r|
LPMA|Cristiano Ronaldo|Madeira|32.698|-16.774|2781|1|ri|
LPPD|João Paulo II|Ponta Delgada (Azoren)|37.741|-25.698|2500|1|i|
LIRF|Fiumicino|Rom|41.800|12.239|3900|4|hc|
LIRA|Ciampino|Rom-Ciampino|41.799|12.595|2200|1|c|
LIMC|Malpensa|Mailand|45.630|8.723|3920|3|hc|
LIML|Linate|Mailand-Linate|45.445|9.277|2440|2|c|
LIME|Orio al Serio|Bergamo|45.674|9.704|2934|2|c|
LIPZ|Marco Polo|Venedig|45.505|12.352|3300|2|cr|
LIPE|Guglielmo Marconi|Bologna|44.535|11.289|2800|2|c|
LIRQ|Peretola|Florenz|43.810|11.205|1750|1|cr|
LIRP|Galilei|Pisa|43.684|10.393|2993|1|c|
LIRN|Capodichino|Neapel/Capri|40.886|14.291|2650|2|r|
LICC|Fontanarossa|Catania|37.467|15.066|2435|2|ri|
LICJ|Falcone-Borsellino|Palermo|38.176|13.091|3326|2|ri|
LIEO|Olbia|Costa Smeralda|40.899|9.518|2745|1|ri|
LIEE|Elmas|Cagliari|39.251|9.054|2804|1|ri|
LIBD|Karol Wojtyła|Bari|41.139|16.761|3000|1|c|
LIMF|Caselle|Turin|45.201|7.650|3300|1|c|
LMML|Luqa|Malta|35.857|14.477|3540|2|ri|
LGAV|Eleftherios Venizelos|Athen|37.936|23.947|4000|3|hc|
LGTS|Makedonia|Thessaloniki|40.520|22.971|3440|2|c|
LGIR|Heraklion|Kreta|35.340|25.180|2714|2|ri|
LGRP|Diagoras|Rhodos|36.405|28.086|3305|2|ri|
LGKR|Ioannis Kapodistrias|Korfu|39.602|19.912|2373|1|ri|
LGKO|Hippokrates|Kos|36.793|27.092|2390|1|ri|
LGMK|Mykonos|Mykonos|37.435|25.348|1900|1|ri|
LGSR|Santorini|Santorini|36.399|25.479|2120|1|ri|
LCLK|Larnaka|Zypern|34.875|33.625|2980|2|ri|
LCPH|Paphos|Paphos|34.718|32.486|2700|1|ri|
LTFM|Istanbul|Istanbul|41.262|28.742|4100|4|hc|
LTFJ|Sabiha Gökçen|Istanbul-Sabiha|40.899|29.309|3000|3|c|
LTAI|Antalya|Antalya|36.899|30.800|3400|3|r|
LTBS|Dalaman|Dalaman|36.713|28.793|3000|1|r|
LTFE|Milas-Bodrum|Bodrum|37.251|27.664|3000|1|r|
LTAC|Esenboğa|Ankara|40.128|32.995|3750|2|c|
LTBJ|Adnan Menderes|Izmir|38.292|27.157|3240|2|c|
LDZA|Franjo Tuđman|Zagreb|45.743|16.069|3250|2|c|
LDSP|Split|Split|43.539|16.298|2550|1|r|
LDDU|Dubrovnik|Dubrovnik|42.561|18.268|3300|1|r|
LJLJ|Jože Pučnik|Ljubljana|46.224|14.458|3300|1|c|
LYBE|Nikola Tesla|Belgrad|44.818|20.309|3400|2|c|
LYTV|Tivat|Tivat|42.405|18.723|2500|1|r|
LWSK|Skopje|Skopje|41.962|21.621|2950|1|c|
LATI|Mutter Teresa|Tirana|41.415|19.721|2750|1|c|
LBSF|Sofia|Sofia|42.695|23.406|3600|2|c|
LBBG|Burgas|Burgas|42.570|27.515|3200|1|r|
LBWN|Varna|Varna|43.232|27.825|2500|1|r|
LROP|Henri Coandă|Bukarest|44.572|26.102|3500|2|c|
LUKK|Chișinău|Chișinău|46.928|28.931|3590|1|c|
LKPR|Václav Havel|Prag|50.101|14.260|3715|3|c|
LKTB|Tuřany|Brünn|49.151|16.694|3130|1|c|
LZIB|M. R. Štefánik|Bratislava|48.170|17.213|3190|1|c|
LHBP|Liszt Ferenc|Budapest|47.437|19.262|3707|2|c|
EPWA|Chopin|Warschau|52.166|20.967|3690|3|hc|
EPKK|Balice|Krakau|50.078|19.785|2550|2|c|
EPGD|Lech Wałęsa|Danzig|54.378|18.466|2800|2|c|
EPWR|Kopernikus|Breslau|51.103|16.886|2503|1|c|
EPPO|Ławica|Posen|52.421|16.826|2504|1|c|
EYVI|Vilnius|Vilnius|54.634|25.286|2515|1|c|
EVRA|Riga|Riga|56.924|23.971|3200|2|c|
EETN|Lennart Meri|Tallinn|59.413|24.833|3480|1|c|
OMDB|Dubai International|Dubai|25.253|55.364|4000|4|hc|
OMDW|Al Maktoum|Dubai-World Central|24.896|55.161|4500|1|hc|
OMAA|Zayed International|Abu Dhabi|24.433|54.651|4100|3|hc|
OTHH|Hamad|Doha|25.273|51.608|4850|4|hc|
OERK|King Khalid|Riad|24.958|46.699|4200|3|c|
OEJN|King Abdulaziz|Dschidda|21.680|39.157|4000|3|c|
OBBI|Bahrain|Bahrain|26.271|50.634|3956|2|c|
OKBK|Kuwait|Kuwait|29.227|47.969|3400|2|c|
OOMS|Muscat|Maskat|23.593|58.284|4000|2|cr|
LLBG|Ben Gurion|Tel Aviv|32.011|34.887|3657|3|c|
OJAI|Queen Alia|Amman|31.723|35.993|3660|2|c|
OLBA|Rafic Hariri|Beirut|33.821|35.488|3800|2|c|
HECA|Kairo|Kairo|30.122|31.406|4000|3|hc|
HEGN|Hurghada|Hurghada|27.178|33.799|4000|2|r|
HESH|Sharm el-Sheikh|Sharm el-Sheikh|27.977|34.395|3081|2|r|
GMMN|Mohammed V|Casablanca|33.367|-7.590|3720|2|c|
GMMX|Menara|Marrakesch|31.607|-8.036|3100|2|rc|
GMAD|Al Massira|Agadir|30.325|-9.413|3200|1|r|
DTTA|Carthage|Tunis|36.851|10.227|3200|2|c|
DTNH|Enfidha-Hammamet|Hammamet|36.076|10.439|3300|1|r|
DAAG|Houari Boumediene|Algier|36.691|3.215|3500|2|c|
GOBD|Blaise Diagne|Dakar|14.670|-17.073|3500|1|c|
DGAA|Kotoka|Accra|5.605|-0.167|3403|1|c|
DIAP|Félix Houphouët-Boigny|Abidjan|5.261|-3.926|3000|1|c|
DNMM|Murtala Muhammed|Lagos|6.577|3.321|3900|2|c|
HAAB|Bole|Addis Abeba|8.978|38.799|3800|3|hc|
HKJK|Jomo Kenyatta|Nairobi|-1.319|36.928|4117|3|hc|
HTKJ|Kilimanjaro|Kilimandscharo|-3.429|37.074|3600|1|r|
HTZA|Abeid Amani Karume|Sansibar|-6.222|39.225|3022|1|ri|
FAOR|O. R. Tambo|Johannesburg|-26.139|28.246|4400|3|hc|
FACT|Kapstadt|Kapstadt|-33.965|18.602|3201|3|cr|
FIMP|Sir Seewoosagur Ramgoolam|Mauritius|-20.430|57.683|3370|2|ri|
FSIA|Seychelles|Seychellen|-4.674|55.522|2987|1|ri|
FMEE|Roland Garros|Réunion|-20.887|55.510|3200|1|ri|
GVSV|Cesária Évora|São Vicente (Kapverden)|16.833|-25.055|2000|1|ri|
GVAC|Amílcar Cabral|Sal (Kapverden)|16.741|-22.949|3272|1|ri|
VRMM|Velana|Malé (Malediven)|4.192|73.529|3400|2|ri|
VCBI|Bandaranaike|Colombo|7.181|79.884|3350|2|cr|
VIDP|Indira Gandhi|Delhi|28.566|77.103|4430|4|hc|
VABB|Chhatrapati Shivaji|Mumbai|19.089|72.868|3660|4|hc|
VOBL|Kempegowda|Bengaluru|13.198|77.706|4000|3|c|
VOGO|Dabolim|Goa|15.381|73.831|3430|1|r|
VNKT|Tribhuvan|Kathmandu|27.697|85.359|3050|1|m|
OPKC|Jinnah|Karatschi|24.907|67.161|3400|2|c|
UTTT|Taschkent|Taschkent|41.258|69.281|4000|1|c|
UAAA|Almaty|Almaty|43.352|77.040|4400|2|c|
UBBB|Heydar Aliyev|Baku|40.467|50.047|4000|2|c|
UGTB|Schota Rustaweli|Tiflis|41.669|44.955|3000|1|c|
VTBS|Suvarnabhumi|Bangkok|13.690|100.750|4000|4|hc|
VTSP|Phuket|Phuket|8.113|98.317|3000|2|ri|
VTSM|Samui|Koh Samui|9.548|100.062|2100|1|ri|
VTCC|Chiang Mai|Chiang Mai|18.767|98.963|3100|1|c|
WSSS|Changi|Singapur|1.359|103.989|4000|4|hc|
WSSL|Seletar|Singapur-Seletar|1.417|103.868|1836|1|c|
WMKK|Kuala Lumpur|Kuala Lumpur|2.745|101.710|4124|3|hc|
WADD|Ngurah Rai|Bali|-8.748|115.167|3000|3|ri|
WIII|Soekarno-Hatta|Jakarta|-6.126|106.656|3660|3|c|
RPLL|Ninoy Aquino|Manila|14.509|121.020|3737|3|c|
VVTS|Tan Son Nhat|Ho-Chi-Minh-Stadt|10.819|106.652|3800|3|c|
VVNB|Noi Bai|Hanoi|21.221|105.807|3800|2|c|
VHHH|Chek Lap Kok|Hongkong|22.309|113.915|3800|4|hc|
VMMC|Macau|Macau|22.150|113.592|3360|1|c|
RCTP|Taoyuan|Taipeh|25.078|121.233|3800|3|hc|
ZBAA|Capital|Peking|40.080|116.585|3800|4|hc|
ZSPD|Pudong|Shanghai|31.143|121.805|4000|4|hc|
ZGGG|Baiyun|Guangzhou|23.392|113.299|3800|3|c|
RKSI|Incheon|Seoul|37.463|126.441|4000|4|hc|
RJTT|Haneda|Tokio|35.552|139.780|3000|4|hc|
RJAA|Narita|Tokio-Narita|35.765|140.386|4000|3|hc|
RJBB|Kansai|Osaka|34.427|135.244|4000|3|c|
RJCC|New Chitose|Sapporo|42.775|141.692|3000|2|cm|
ROAH|Naha|Okinawa|26.196|127.646|3000|1|ri|
YSSY|Kingsford Smith|Sydney|-33.946|151.177|3962|4|hc|
YMML|Tullamarine|Melbourne|-37.673|144.843|3657|3|c|
YBBN|Brisbane|Brisbane|-27.384|153.117|3560|3|c|
YPPH|Perth|Perth|-31.940|115.967|3444|2|c|
YBCS|Cairns|Cairns|-16.886|145.755|3196|1|r|
NZAA|Auckland|Auckland|-37.008|174.792|3635|3|hc|
NZQN|Queenstown|Queenstown|-45.021|168.739|1891|1|mr|mtn
NFFN|Nadi|Fidschi|-17.755|177.443|3273|1|ri|
NTAA|Faa'a|Tahiti|-17.553|-149.607|3420|1|ri|
KJFK|John F. Kennedy|New York|40.640|-73.779|4423|4|hc|
KEWR|Newark|Newark|40.692|-74.169|3353|3|c|
KTEB|Teterboro|New York-Teterboro|40.850|-74.061|2134|1|hc|
KBOS|Logan|Boston|42.364|-71.005|3073|3|c|
KIAD|Dulles|Washington|38.944|-77.456|3505|3|c|
KATL|Hartsfield-Jackson|Atlanta|33.637|-84.428|3776|4|hc|
KORD|O'Hare|Chicago|41.979|-87.904|3962|4|hc|
KDFW|Dallas/Fort Worth|Dallas|32.897|-97.038|4084|4|hc|
KIAH|George Bush|Houston|29.984|-95.341|3658|3|c|
KDEN|Denver|Denver|39.856|-104.674|4877|4|hc|
KLAX|Los Angeles|Los Angeles|33.943|-118.408|3685|4|hc|
KVNY|Van Nuys|Los Angeles-Van Nuys|34.210|-118.490|2438|1|c|
KSFO|San Francisco|San Francisco|37.619|-122.375|3618|4|hc|
KSEA|Seattle-Tacoma|Seattle|47.450|-122.309|3627|3|c|
KLAS|Harry Reid|Las Vegas|36.080|-115.152|4423|3|cr|
KPHX|Sky Harbor|Phoenix|33.434|-112.012|3502|3|c|
KMIA|Miami|Miami|25.795|-80.287|3962|4|hc|
KMCO|Orlando|Orlando|28.429|-81.309|3659|3|r|
KPBI|Palm Beach|Palm Beach|26.683|-80.096|3048|2|rc|
KASE|Aspen|Aspen|39.223|-106.869|2440|1|mr|mtn
KEGE|Eagle County|Vail|39.643|-106.918|2743|1|mr|mtn
PHNL|Daniel K. Inouye|Honolulu|21.319|-157.922|3753|3|ri|
PANC|Ted Stevens|Anchorage|61.174|-149.996|3530|2|c|
CYYZ|Pearson|Toronto|43.677|-79.631|3389|4|hc|
CYUL|Trudeau|Montreal|45.471|-73.741|3353|3|c|
CYVR|Vancouver|Vancouver|49.194|-123.184|3505|3|c|
CYYC|Calgary|Calgary|51.131|-114.010|4267|2|cm|
MMMX|Benito Juárez|Mexiko-Stadt|19.436|-99.072|3952|4|hc|
MMUN|Cancún|Cancún|21.037|-86.877|3500|3|r|
MMSD|Los Cabos|Los Cabos|23.152|-109.721|3000|1|r|
MUHA|José Martí|Havanna|22.989|-82.409|4000|2|c|
MYNN|Lynden Pindling|Nassau (Bahamas)|25.039|-77.466|3358|2|ri|
MDPC|Punta Cana|Punta Cana|18.567|-68.363|3100|2|ri|
MKJS|Sangster|Montego Bay|18.504|-77.913|2660|1|ri|
TNCM|Princess Juliana|St. Maarten|18.041|-63.109|2300|1|ri|
TBPB|Grantley Adams|Barbados|13.075|-59.492|3353|1|ri|
TXKF|L. F. Wade|Bermuda|32.364|-64.679|2961|1|ri|
MPTO|Tocumen|Panama-Stadt|9.071|-79.383|3050|3|hc|
SKBO|El Dorado|Bogotá|4.702|-74.147|3800|3|c|
SEQM|Mariscal Sucre|Quito|-0.129|-78.358|4100|1|m|
SPJC|Jorge Chávez|Lima|-12.022|-77.114|3507|3|c|
SCEL|Arturo Merino Benítez|Santiago de Chile|-33.393|-70.786|3800|3|c|
SAEZ|Ezeiza|Buenos Aires|-34.822|-58.536|3300|3|c|
SUMU|Carrasco|Montevideo|-34.838|-56.031|3200|1|c|
SBGR|Guarulhos|São Paulo|-23.435|-46.473|3700|4|hc|
SBGL|Galeão|Rio de Janeiro|-22.810|-43.251|4000|3|cr|`;
const TAGN={h:'hub',c:'city',r:'resort',i:'island',m:'mountain'};
const A={},APL=[];
AP_RAW.trim().split('\n').forEach(l=>{const p=l.split('|');const a={i:p[0],n:p[1],c:p[2],lat:+p[3],lon:+p[4],rwy:+p[5],sz:+p[6],tags:p[7].split('').map(t=>TAGN[t]),q:p[8]?p[8].split(' '):[]};A[a.i]=a;APL.push(a)});

/* Flugzeugklassen: h = Kapitänsgage €/Blockstunde (Privatjet), rate = Charterpreis €/h, al = Airline-Gruppe */
const CL={L:{n:'Light Jet',h:95,rate:3200},M:{n:'Midsize',h:115,rate:4500},S:{n:'Super-Midsize',h:135,rate:6000},G:{n:'Large',h:155,rate:7800},
X:{n:'Long Range',h:180,rate:9800},U:{n:'Ultra Long Range',h:210,rate:12500},B:{n:'Bizliner',h:235,rate:16000},
R:{n:'Regional',h:140,rate:9000,al:'R'},N:{n:'Narrowbody',h:165,rate:14000,al:'N'},W:{n:'Widebody',h:200,rate:28000,al:'W'}};
const alGroup=c=>CL[c]&&CL[c].al?CL[c].al:(c==='B'||c==='U'||c==='X'?'N':'R');
function P(seg,n,mfr,cls,range,kt,pax,rwy,burn,icao,oew,mzfw,mtow,mlw,fuel,ceil,note){return{seg,n,mfr,cls,range,kt,mach:+(kt/573).toFixed(2),pax,rwy,burn,icao,sb:icao,oew,mzfw,mtow,mlw,fuel,ceil,note:note||''}}
const ACS=[
P('jet','HondaJet Elite II','Honda','L',1547,422,6,1200,450,'HDJT',3600,4080,5035,4740,1310,430),P('jet','Phenom 100EV','Embraer','L',1178,406,5,1100,400,'E50P',3275,3880,4800,4470,1270,410),
P('jet','Phenom 300E','Embraer','L',2010,464,9,1100,600,'E55P',5360,6250,8415,7650,2430,450),P('jet','Citation CJ4 Gen2','Cessna','L',2165,451,9,1100,650,'C25C',4880,5900,7761,7103,2640,450),
P('jet','PC-24','Pilatus','L',2000,440,8,900,600,'PC24',5160,6260,8300,7665,2720,450),P('jet','Learjet 75 Liberty','Bombardier','M',2080,465,8,1400,750,'LJ75',6100,7258,9752,8709,2740,510),
P('jet','Citation Latitude','Cessna','M',2700,446,9,1200,850,'C68A',9100,10660,13970,12610,5200,450),P('jet','Praetor 500','Embraer','M',3340,466,9,1300,900,'E545',10800,12610,17040,15050,5900,450),
P('jet','Praetor 600','Embraer','S',4018,466,12,1400,1000,'E550',11500,13350,19440,16800,7600,450),P('jet','Citation Longitude','Cessna','S',3500,483,12,1500,1050,'C700',11000,13100,17985,15900,6600,450),
P('jet','Challenger 350','Bombardier','S',3200,470,10,1500,1000,'CL35',11100,12020,18416,15343,6300,450),P('jet','G280','Gulfstream','S',3600,482,10,1500,1050,'G280',10800,12000,17962,14900,6600,450),
P('jet','Legacy 650E','Embraer','G',3900,459,13,1800,1400,'E35L',14000,17100,24300,20000,9600,410,'ERJ-Familie'),P('jet','Challenger 650','Bombardier','G',4000,470,12,1750,1300,'CL60',12300,14515,21863,17237,9072,410),
P('jet','Falcon 2000LXS','Dassault','G',4000,470,10,1500,1200,'F2TH',11400,13200,19414,18300,8400,470),P('jet','Falcon 8X','Dassault','X',6450,488,14,1800,1500,'FA8X',16300,19300,33113,28000,16200,510),
P('jet','G650ER','Gulfstream','U',7500,516,16,1900,1700,'GLF6',24500,26500,47900,37700,22200,510),P('jet','Global 7500','Bombardier','U',7700,516,17,1900,1800,'GL7T',25400,28500,52200,39000,25800,510),
P('jet','Lineage 1000E','Embraer','B',4600,470,19,2000,2300,'E190',33000,38500,54500,45000,20000,410,'E190-Basis'),P('jet','ACJ319neo','Airbus','B',6750,450,25,2300,2500,'A19N',44000,60300,75500,63900,32000,410),
P('jet','BBJ (737-700)','Boeing','B',6000,450,25,2400,2600,'B737',43000,62700,77600,66360,31000,410),
P('air','ATR 72-600','ATR','R',825,275,70,1400,650,'AT76',13500,21000,23000,22350,5000,250),P('air','CRJ900','Bombardier','R',1550,450,90,1900,1800,'CRJ9',21800,32900,38330,33340,8800,410),
P('air','E175','Embraer','R',2000,450,88,1800,1900,'E175',21900,31700,38790,34000,9300,410),P('air','E190','Embraer','R',2400,450,100,2000,2200,'E190',28000,40800,51800,44000,12970,410),
P('air','E195-E2','Embraer','N',2600,450,136,2000,2000,'E295',35700,52300,62500,54000,13690,410),P('air','A220-300','Airbus','N',3400,447,145,2000,2100,'BCS3',37100,55800,70900,61000,17300,410),
P('air','A320neo','Airbus','N',3400,450,180,2100,2300,'A20N',44300,64300,79000,67400,18700,398),P('air','A321neo','Airbus','N',3500,450,220,2300,2600,'A21N',50100,75600,97000,79200,25500,398),
P('air','737-800','Boeing','N',2900,453,189,2300,2500,'B738',41400,62700,79000,66300,20800,410),P('air','737 MAX 8','Boeing','N',3500,453,189,2300,2300,'B38M',45070,65950,82190,69310,20700,410),
P('air','A300-600R','Airbus','W',4000,470,266,2500,5500,'A306',90000,130000,171700,140000,54900,400),P('air','A330-900','Airbus','W',7200,470,300,2800,5700,'A339',137000,181000,251000,191000,111000,410),
P('air','A350-900','Airbus','W',8100,488,315,2800,6000,'A359',142000,195700,283000,207000,110500,430),P('air','787-9','Boeing','W',7500,488,290,2800,5600,'B789',128800,181400,254000,192800,101000,430),
P('air','777-300ER','Boeing','W',7300,490,396,3200,7500,'B77W',167800,237700,351500,251300,145500,431)];
const SBT=[...new Set([...ACS.map(a=>a.sb),'A319','A320','A321','A332','A333','A388','B739','B744','B748','B77L','B788','E170','E195','E290','DH8D','AT72','MD11'])].sort();

/* Privatjet-Kunden (fiktiv) */
const N={biz:['Telefonkonferenz im Reiseflug: ruhige Kabine, Ansagen kurz halten.','Catering: leichtes Frühstück und Espresso.','Wagen wartet am FBO, Ankunftszeit vorab melden.','Vertrauliche Unterlagen an Bord.'],
fam:['Ein Hund reist in der Kabine mit.','Kindersitz wird benötigt.','Kinder an Bord: bitte möglichst sanfte Landung.','Viel Urlaubsgepäck inkl. Golfbags, Masse prüfen.'],
art:['Instrumente im Frachtraum: Masse und Schwerpunkt sorgfältig rechnen.','Diskretion: Ankunft am FBO-Hinterausgang, keine Fotos.','Crew-Catering für das Team nachbestellt.'],
med:['Organtransport: Zeitfenster kritisch, Priorität bei ATC angemeldet.','Medizinisches Team mit Kühlbox, Krankenwagen wartet am Vorfeld.'],
vip:['Sicherheitspersonal an Bord, Parkposition mit Fahrzeugeskorte.','Protokoll: Begrüßung durch den Kapitän an der Treppe.','Halal-Catering, kein Alkohol an Bord.'],
spt:['Teamcharter: volles Gepäck, Masse und Schwerpunkt prüfen.','Rückkehr vom Auswärtsspiel: Mannschaft will schlafen, Kabine dunkel.']};
const CU=[{id:'brenner',n:'Brenner Logistik AG',k:'biz',t:1,p:[2,5],pref:['city','hub'],s:1.2},{id:'kaiser',n:'Kaiser & Partner Rechtsanwälte',k:'biz',t:1,p:[1,4],pref:['city'],s:1.5},
{id:'weidinger',n:'Familie Weidinger',k:'fam',t:1,p:[3,6],pref:['resort','island'],s:.8},{id:'nordlicht',n:'Nordlicht Energy SE',k:'biz',t:1,p:[3,8],pref:['hub','city'],s:1.1},
{id:'medair',n:'MedAir Transplant-Logistik',k:'med',t:1,p:[1,3],pref:[],s:2},{id:'valon',n:'Valon Records',k:'art',t:2,p:[4,9],pref:['city'],s:1.1,tour:1},
{id:'rheinstadt',n:'FC Rheinstadt',k:'spt',t:2,p:[9,25],pref:['city','hub'],s:1},{id:'lumen',n:'Lumen Film Studios',k:'art',t:2,p:[3,8],pref:['resort','city'],s:1},
{id:'moretti',n:'Familie Moretti',k:'fam',t:2,p:[4,8],pref:['resort','island','mountain'],s:.9},{id:'ostwind',n:'Ostwind Ventures',k:'biz',t:2,p:[2,6],pref:['hub','city'],s:1.3,far:1},
{id:'qasimi',n:'Al-Qasimi Holding',k:'vip',t:3,p:[6,16],pref:['hub','resort'],s:1.4,far:1},{id:'valdemar',n:'Haus Valdemar (Königshaus)',k:'vip',t:3,p:[4,12],pref:['city','mountain'],s:1.8},
{id:'novalux',n:'Nova Lux World Tour',k:'art',t:3,p:[4,12],pref:['city','hub'],s:1.2,tour:1}];
const CX={};CU.forEach(c=>CX[c.id]=c);

/* Zufallsnamen für fiktive Airlines */
const AL_A=['Rhein','Alpen','Elbe','Main','Taunus','Lahn','Hansa','Baltic','Aurora','Silber','Falken','Kranich','Polar','Zephyr','Meridian','Horizont','Adler','Vela','Orion','Sirius','Nova','Lumen','Atlantis','Boreal','Kestrel','Edelweiss','Arkona','Mistral','Solaris','Corvus','Vento','Cirrus','Halcyon','Isar','Weser','Spree','Bodensee','Harz','Eifel','Saale'];
const AL_B=['Airways','Air','Airlines','Aviation','Express','Connect','Jet','Flug','Wings','Sky'];
