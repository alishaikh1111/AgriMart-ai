"""
Agriamart AI - Plant Disease Knowledge Base
Covers major Indian and global agricultural crops: Tomato, Potato, Corn/Maize, Rice, Cotton, Chilli, Apple, Grape, Wheat, etc.
Includes symptoms, causes, organic and safe chemical treatments, preventive measures, and Agriamart product recommendations.
"""

DISEASE_DATABASE = {
    "tomato_early_blight": {
        "crop": "Tomato",
        "disease": "Early Blight (Alternaria solani)",
        "is_healthy": False,
        "severity": "Moderate to High",
        "symptoms": [
            "Concentric rings forming target-like dark brown to black spots on older leaves.",
            "Yellow halo (chlorosis) surrounding necrotic leaf spots.",
            "Premature defoliation starting from the lower canopy upwards.",
            "Sunscald on exposed tomato fruits due to leaf drop."
        ],
        "causes": [
            "Fungal pathogen: Alternaria solani.",
            "High relative humidity (>80%) and warm temperatures (24°C - 29°C).",
            "Fungal spores overwintering in infected plant debris and soil.",
            "Splashing rainwater or overhead sprinkler irrigation spreading spores."
        ],
        "suggested_actions": [
            "Prune and destroy infected lower leaves immediately (do not compost).",
            "Switch from overhead watering to drip or furrow irrigation to keep foliage dry.",
            "Stake or cage tomato plants to improve air circulation and prevent soil contact.",
            "Apply organic mulch around the plant base to create a splash barrier."
        ],
        "treatment": {
            "organic": "Foliar spray of Neem Oil (10,000 PPM) at 3 ml/L or Trichoderma viride biological culture (5g/L) every 7-10 days.",
            "chemical": "Approved protective fungicides: Mancozeb 75% WP (2.5 g/L) or Copper Oxychloride 50% WP (3 g/L). For systemic control, Azoxystrobin + Difenoconazole as per CIBRC dosage guidelines."
        },
        "preventive_measures": [
            "Practice minimum 3-year crop rotation with non-solanaceous crops.",
            "Use certified disease-free seeds and disease-resistant hybrid varieties.",
            "Ensure wide plant spacing (60 cm x 45 cm) for optimal canopy aeration."
        ],
        "recommended_products": [
            {
                "name": "AgriShield Mancozeb 75% WP Fungicide",
                "category": "Fungicides",
                "benefit": "Broad-spectrum contact fungicide to prevent Alternaria spore germination."
            },
            {
                "name": "BioNeem 10,000 PPM Pure Cold Pressed Neem Oil",
                "category": "Organic Fertilizers",
                "benefit": "Organic bio-fungicide suppressing spore multiplication."
            },
            {
                "name": "CopperMaster 50% WP Copper Oxychloride",
                "category": "Fungicides",
                "benefit": "Long-lasting protective shield against leaf spots and blights."
            }
        ]
    },
    "tomato_late_blight": {
        "crop": "Tomato",
        "disease": "Late Blight (Phytophthora infestans)",
        "is_healthy": False,
        "severity": "Critical / Severe",
        "symptoms": [
            "Water-soaked irregular pale green to dark brown patches on leaves.",
            "White velvety fungal/mildew growth on the underside of leaves during humid mornings.",
            "Rapid collapse and browning of entire stems and foliage.",
            "Dark, firm, sunken rot lesions on tomato fruit shoulders."
        ],
        "causes": [
            "Oomycete water-mold pathogen: Phytophthora infestans.",
            "Cool, damp, and rainy weather with temperatures between 15°C and 22°C.",
            "Prolonged leaf wetness for more than 8-10 consecutive hours."
        ],
        "suggested_actions": [
            "Remove and incinerate heavily infected plants immediately to prevent field-wide devastation.",
            "Eliminate volunteer potato and tomato plants in nearby areas.",
            "Immediately suspend overhead irrigation."
        ],
        "treatment": {
            "organic": "Bordeaux Mixture (1%) spray or Copper Hydroxide application at the earliest onset.",
            "chemical": "Metalaxyl 8% + Mancozeb 64% WP (Ridomil MZ) at 2.5 g/L or Cymoxanil + Mancozeb spray."
        },
        "preventive_measures": [
            "Plant resistant tomato cultivars (e.g., Mountain Magic, Defiant PHR).",
            "Avoid planting tomatoes adjacent to potato fields.",
            "Monitor regional weather alerts for late blight disease forecasting."
        ],
        "recommended_products": [
            {
                "name": "Metalaxyl-Mancozeb Twin Shield Fungicide",
                "category": "Fungicides",
                "benefit": "Systemic and contact action halts active oomycete blight."
            },
            {
                "name": "Bordeaux Pro Copper Wettable Powder",
                "category": "Fungicides",
                "benefit": "Proven protective spray for wet weather conditions."
            }
        ]
    },
    "tomato_leaf_curl": {
        "crop": "Tomato",
        "disease": "Tomato Yellow Leaf Curl Virus (TYLCV)",
        "is_healthy": False,
        "severity": "High",
        "symptoms": [
            "Severe upward curling and cupping of leaflets.",
            "Marked interveinal chlorosis (yellowing) with green veins.",
            "Stunted bushy plant growth with shortened internodes.",
            "Drastic flower drop and failure to set marketable fruit."
        ],
        "causes": [
            "Begomovirus: Tomato Yellow Leaf Curl Virus.",
            "Transmitted exclusively by the Whitefly vector (Bemisia tabaci).",
            "Hot, dry periods favoring whitefly population explosions."
        ],
        "suggested_actions": [
            "Uproot and destroy virus-infected plants immediately (no chemical cures the virus itself).",
            "Install yellow sticky traps (15-20 traps per acre) at canopy level to monitor and trap whiteflies.",
            "Erect 40-mesh insect netting around greenhouse or nursery borders."
        ],
        "treatment": {
            "organic": "Spray Neem Oil (10,000 PPM) @ 3 ml/L or Pongamia pinnata (Karanja) oil to repel whitefly vectors.",
            "chemical": "Control whitefly vector: Acetamiprid 20% SP @ 0.5 g/L or Thiamethoxam 25% WG @ 0.3 g/L."
        },
        "preventive_measures": [
            "Grow vector-tolerant hybrids.",
            "Avoid planting during peak whitefly migration seasons.",
            "Spray micro-nutrients (Zinc, Boron) to strengthen overall plant vigor."
        ],
        "recommended_products": [
            {
                "name": "VectorCatch Yellow Sticky Traps (Pack of 25)",
                "category": "Farming Equipment",
                "benefit": "Mass trapping of whiteflies, thrips, and aphids without chemicals."
            },
            {
                "name": "ThiaGuard 25% WG Systemic Insecticide",
                "category": "Insecticides",
                "benefit": "Effective whitefly vector management protecting new growth."
            }
        ]
    },
    "tomato_healthy": {
        "crop": "Tomato",
        "disease": "Healthy Plant (No Disease Detected)",
        "is_healthy": True,
        "severity": "None",
        "symptoms": [
            "Lush, vibrant deep green foliage with uniform leaf surface.",
            "Turgid and erect leaves without chlorosis, spots, or curling.",
            "Active vegetative apical growth and healthy blossom formation."
        ],
        "causes": [
            "Optimal soil nutrients, balanced nitrogen-phosphorus-potash (NPK), and proper moisture management."
        ],
        "suggested_actions": [
            "Maintain current balanced irrigation and fertilization schedule.",
            "Apply preventative organic mulch around root zones.",
            "Conduct routine weekly scouting for early insect or fungal signs."
        ],
        "treatment": {
            "organic": "Continue prophylactic Seaweed liquid extract spray (2 ml/L) once every 14 days for enhanced immunity.",
            "chemical": "No chemical treatment required."
        },
        "preventive_measures": [
            "Balanced fertigation with potassium and calcium to prevent blossom end rot.",
            "Ensure regular staking and weed removal."
        ],
        "recommended_products": [
            {
                "name": "Organic Seaweed Bio-Stimulant Tonic",
                "category": "Organic Fertilizers",
                "benefit": "Boosts chlorophyll, root expansion, and systemic stress tolerance."
            },
            {
                "name": "Chelated Micronutrient Booster Mix",
                "category": "Fertilizers",
                "benefit": "Provides zinc, boron, iron, and magnesium for maximum crop yield."
            }
        ]
    },
    "potato_early_blight": {
        "crop": "Potato",
        "disease": "Early Blight (Alternaria solani)",
        "is_healthy": False,
        "severity": "Moderate",
        "symptoms": [
            "Brown-black pinpoint spots expanding into target-like concentric rings on potato leaves.",
            "Premature senescence and drying of lower canopy foliage.",
            "Brown corky dry rot beneath the skin of harvested tubers."
        ],
        "causes": [
            "Fungus: Alternaria solani.",
            "Intermittent dry and wet spells with heavy dew periods.",
            "Nitrogen deficiency weakening plant foliage immunity."
        ],
        "suggested_actions": [
            "Destroy potato haulms (stems) 10-14 days before harvest.",
            "Maintain adequate nitrogen and potassium fertility levels."
        ],
        "treatment": {
            "organic": "Foliar spray of Trichoderma harzianum or copper-based bio-spray.",
            "chemical": "Chlorothalonil 75% WP @ 2 g/L or Mancozeb 75% WP @ 2.5 g/L."
        },
        "preventive_measures": [
            "Plant certified disease-free seed tubers.",
            "Deep summer plowing to bury previous crop debris."
        ],
        "recommended_products": [
            {
                "name": "Kavach 75% WP Chlorothalonil Fungicide",
                "category": "Fungicides",
                "benefit": "Superior multi-site protective action on potato foliage."
            }
        ]
    },
    "potato_late_blight": {
        "crop": "Potato",
        "disease": "Late Blight (Phytophthora infestans)",
        "is_healthy": False,
        "severity": "Critical / Severe",
        "symptoms": [
            "Large water-soaked spots with oily appearance turning purplish-black.",
            "White cottony fungal ring on lower leaf surfaces under high morning humidity.",
            "Foul odor in fields as foliage decays rapidly.",
            "Tubers develop dry, granular reddish-brown flesh rot."
        ],
        "causes": [
            "Pathogen: Phytophthora infestans.",
            "High relative humidity (>90%) with ambient temperatures between 10°C and 20°C."
        ],
        "suggested_actions": [
            "Rogue and destroy infected tuber hills immediately.",
            "Ensure proper earthing up to protect developing tubers from spore wash-in."
        ],
        "treatment": {
            "organic": "Prophylactic spray of Copper Oxychloride 50% WP @ 3 g/L before rains.",
            "chemical": "Dimethomorph 50% WP @ 1 g/L + Mancozeb or Cymoxanil 8% + Mancozeb 64%."
        },
        "preventive_measures": [
            "Never use infected seed tubers.",
            "Destroy cull piles away from agricultural fields."
        ],
        "recommended_products": [
            {
                "name": "DimethoMax 50% WP Oomycete Fungicide",
                "category": "Fungicides",
                "benefit": "Translaminar and curative protection against late blight."
            }
        ]
    },
    "potato_healthy": {
        "crop": "Potato",
        "disease": "Healthy Plant (No Disease Detected)",
        "is_healthy": True,
        "severity": "None",
        "symptoms": [
            "Crisp, lush dark green compound leaves.",
            "Stout, vigorous vegetative growth without spotting or wilting."
        ],
        "causes": [
            "Healthy soil microbiome, proper ridge formation, and balanced moisture."
        ],
        "suggested_actions": [
            "Ensure periodic earthing-up (mounding) around stems to prevent greening of tubers.",
            "Maintain moderate soil moisture; avoid waterlogging."
        ],
        "treatment": {
            "organic": "Apply Humic Acid 12% solution via drip or drenching for tuber swelling.",
            "chemical": "None required."
        },
        "preventive_measures": [
            "Apply prophylactic protective bio-fungicides every 15 days."
        ],
        "recommended_products": [
            {
                "name": "AgriGold Humic & Fulvic Acid Liquid",
                "category": "Organic Fertilizers",
                "benefit": "Stimulates root growth and uniform tuber enlargement."
            }
        ]
    },
    "rice_blast": {
        "crop": "Rice (Paddy)",
        "disease": "Rice Blast (Magnaporthe oryzae)",
        "is_healthy": False,
        "severity": "High",
        "symptoms": [
            "Spindle-shaped or eye-shaped lesions with gray/whitish centers and reddish-brown borders.",
            "Lesions coalesce, causing complete blighting and drying of paddy leaves.",
            "Neck blast causes blackening of the panicle neck, leading to empty (chaffy) grains."
        ],
        "causes": [
            "Fungus: Magnaporthe oryzae (Pyricularia oryzae).",
            "Excessive nitrogen fertilizer application.",
            "High humidity (>90%) with cloudy days and light drizzling rain."
        ],
        "suggested_actions": [
            "Avoid excessive urea/nitrogen application; split nitrogen into 3-4 doses.",
            "Maintain standing water in paddy fields (avoid moisture stress)."
        ],
        "treatment": {
            "organic": "Seed treatment with Pseudomonas fluorescens (10 g/kg seed) and foliar spray @ 5 g/L.",
            "chemical": "Tricyclazole 75% WP @ 0.6 g/L or Isoprothiolane 40% EC @ 1.5 ml/L at first appearance."
        },
        "preventive_measures": [
            "Use blast-resistant varieties like IR64, MTU1010, or locally certified hybrids.",
            "Treat seeds with carbendazim or bio-agents prior to nursery sowing."
        ],
        "recommended_products": [
            {
                "name": "BeamShield Tricyclazole 75% WP",
                "category": "Fungicides",
                "benefit": "Industry gold standard systemic prevention against leaf and neck blast."
            },
            {
                "name": "BioFluo Pseudomonas Fluorescens Culture",
                "category": "Organic Fertilizers",
                "benefit": "Protects rice root rhizosphere and induces systemic resistance."
            }
        ]
    },
    "rice_brown_spot": {
        "crop": "Rice (Paddy)",
        "disease": "Brown Spot (Bipolaris oryzae)",
        "is_healthy": False,
        "severity": "Moderate",
        "symptoms": [
            "Small, oval to circular dark brown spots resembling sesame seeds on leaves.",
            "Spots have gray centers surrounded by bright yellow halos.",
            "Infected panicles have discolored, shriveled grains with reduced test weight."
        ],
        "causes": [
            "Fungus: Bipolaris oryzae.",
            "Nutrient-deficient soils (especially low potassium, zinc, or silica) and drought stress."
        ],
        "suggested_actions": [
            "Apply balanced muriate of potash (MOP) and zinc sulfate (ZnSO4).",
            "Improve field irrigation and drainage management."
        ],
        "treatment": {
            "organic": "Neem seed kernel extract (NSKE 5%) or Trichoderma foliar drench.",
            "chemical": "Mancozeb 75% WP @ 2.5 g/L or Propiconazole 25% EC @ 1 ml/L."
        },
        "preventive_measures": [
            "Conduct soil test to replenish micro-nutrient deficiencies.",
            "Perform hot water seed treatment at 52°C for 10 minutes before nursery."
        ],
        "recommended_products": [
            {
                "name": "ZincSure Zinc Sulfate 21% Micro-Nutrient",
                "category": "Fertilizers",
                "benefit": "Corrects zinc deficiency, drastically cutting brown spot incidence."
            }
        ]
    },
    "rice_healthy": {
        "crop": "Rice (Paddy)",
        "disease": "Healthy Paddy (No Disease Detected)",
        "is_healthy": True,
        "severity": "None",
        "symptoms": [
            "Vigorous green tillers with erect, clean leaf blades.",
            "No lesion spots, discoloration, or leaf sheath rot.",
            "Strong root establishment in standing water."
        ],
        "causes": [
            "Proper water level management, balanced NPK ratio, and micronutrient sufficiency."
        ],
        "suggested_actions": [
            "Maintain 2-5 cm standing water layer during tillering and panicle initiation.",
            "Apply top-dressing of potash to strengthen culm rigidity against lodging."
        ],
        "treatment": {
            "organic": "Spray Panchagavya (3%) or Seaweed extract for tiller maximization.",
            "chemical": "None required."
        },
        "preventive_measures": [
            "Regular monitoring of brown planthopper (BPH) and leaf folder populations."
        ],
        "recommended_products": [
            {
                "name": "PaddyKing Potash 60% MOP",
                "category": "Fertilizers",
                "benefit": "Increases grain filling percentage and lodging resistance."
            }
        ]
    },
    "corn_leaf_blight": {
        "crop": "Corn (Maize)",
        "disease": "Northern Corn Leaf Blight (Exserohilum turcicum)",
        "is_healthy": False,
        "severity": "Moderate to High",
        "symptoms": [
            "Long, elliptical, grayish-green to tan lesions (cigar-shaped) on leaves.",
            "Lesions measure 2 to 15 cm long, parallel to leaf veins.",
            "Complete canopy burning during high severity, reducing grain filling."
        ],
        "causes": [
            "Fungus: Exserohilum turcicum.",
            "Moderate temperatures (18°C - 27°C) accompanied by extended dew periods."
        ],
        "suggested_actions": [
            "Shred and bury maize stalks post-harvest to reduce fungal inoculum in soil.",
            "Ensure balanced fertilization without excessive nitrogen."
        ],
        "treatment": {
            "organic": "Trichoderma viride application at early vegetative whorl stage.",
            "chemical": "Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1 ml/L or Mancozeb @ 2.5 g/L."
        },
        "preventive_measures": [
            "Plant resistant single-cross maize hybrids.",
            "Rotate corn with legumes (soybean, chickpea, or cowpea)."
        ],
        "recommended_products": [
            {
                "name": "Amistar Duo Systemic Fungicide",
                "category": "Fungicides",
                "benefit": "Dual-action protection keeping corn foliage green through grain fill."
            }
        ]
    },
    "corn_healthy": {
        "crop": "Corn (Maize)",
        "disease": "Healthy Maize (No Disease Detected)",
        "is_healthy": True,
        "severity": "None",
        "symptoms": [
            "Broad, dark green arching leaves without necrotic striping.",
            "Robust stalks with vigorous tassel and silk emergence."
        ],
        "causes": [
            "Adequate nitrogen nutrition, deep tillage, and pest-free whorl."
        ],
        "suggested_actions": [
            "Ensure regular irrigation during the critical tasseling and silking stages.",
            "Scout for Fall Armyworm (FAW) egg masses in whorls."
        ],
        "treatment": {
            "organic": "Foliar spray of Nano Urea / bio-NPK consortia.",
            "chemical": "None required."
        },
        "preventive_measures": [
            "Maintain timely weed management before canopy closure."
        ],
        "recommended_products": [
            {
                "name": "IFFCO Nano Urea Liquid (500ml)",
                "category": "Fertilizers",
                "benefit": "High efficiency foliar nitrogen maximizing leaf photosynthesis."
            }
        ]
    },
    "cotton_bacterial_blight": {
        "crop": "Cotton",
        "disease": "Bacterial Blight / Angular Leaf Spot (Xanthomonas citri pv. malvacearum)",
        "is_healthy": False,
        "severity": "High",
        "symptoms": [
            "Small angular water-soaked spots bounded by leaf veins.",
            "Spots turn brown to purplish-black (Angular Leaf Spot phase).",
            "Blackish lesions on stems causing 'Black Arm' breakage in wind.",
            "Water-soaked oily spots on developing cotton bolls leading to boll rot."
        ],
        "causes": [
            "Bacterium: Xanthomonas citri pv. malvacearum.",
            "High temperature (30°C - 35°C) and relative humidity >85% after monsoon showers."
        ],
        "suggested_actions": [
            "Acid delinting of cotton seed before sowing.",
            "Prompt destruction of infected plant stalks after picking."
        ],
        "treatment": {
            "organic": "Spray Copper Oxychloride 50% WP @ 2.5 g/L mixed with bio-bactericide.",
            "chemical": "Streptocycline (antibacterial) 100 ppm (1 g per 10 L of water) + Copper Oxychloride 50% WP (25 g per 10 L)."
        },
        "preventive_measures": [
            "Use certified resistant Bt-cotton hybrids.",
            "Avoid excessive late-season irrigation."
        ],
        "recommended_products": [
            {
                "name": "Strepto-Plus Agricultural Bactericide (Pack of 5)",
                "category": "Pesticides",
                "benefit": "Curative systemic bactericide controlling angular leaf spot and black arm."
            },
            {
                "name": "Blitox 50 WP Copper Bactericide",
                "category": "Fungicides",
                "benefit": "Prevents bacterial slime wash-off and secondary boll rots."
            }
        ]
    },
    "cotton_healthy": {
        "crop": "Cotton",
        "disease": "Healthy Cotton (No Disease Detected)",
        "is_healthy": True,
        "severity": "None",
        "symptoms": [
            "Broad palmately lobed vibrant green leaves.",
            "Uniform monopodial and sympodial branching with healthy square (bud) formation."
        ],
        "causes": [
            "Proper black cotton soil drainage, basal boron/magnesium nutrition."
        ],
        "suggested_actions": [
            "Apply 19:19:19 water soluble fertilizer during early square formation.",
            "Install pheromone traps for pink bollworm monitoring."
        ],
        "treatment": {
            "organic": "Neem oil spray (5 ml/L) as general sucking-pest deterrent.",
            "chemical": "None required."
        },
        "preventive_measures": [
            "Regular inter-cultivation and weed management."
        ],
        "recommended_products": [
            {
                "name": "CottonMaster NPK 19-19-19 100% Water Soluble",
                "category": "Fertilizers",
                "benefit": "Uniform vegetative and reproductive growth for higher boll counts."
            }
        ]
    },
    "chilli_anthracnose": {
        "crop": "Chilli / Pepper",
        "disease": "Anthracnose / Fruit Rot (Colletotrichum capsici)",
        "is_healthy": False,
        "severity": "High",
        "symptoms": [
            "Circular sunken necrotic spots with black concentric rings of fungal acervuli.",
            "Dieback symptoms: twigs start drying from the tip downwards.",
            "Ripe red fruits exhibit circular sunken lesions with straw-colored centers."
        ],
        "causes": [
            "Fungus: Colletotrichum capsici.",
            "High humidity (80%), temperature around 28°C, and heavy rains."
        ],
        "suggested_actions": [
            "Collect and destroy fallen infected fruits and twigs.",
            "Avoid overhead sprinkler irrigation."
        ],
        "treatment": {
            "organic": "Seed treatment with Trichoderma viride (4 g/kg) and neem oil spray.",
            "chemical": "Azoxystrobin 23% SC @ 1 ml/L or Difenoconazole 25% EC @ 0.5 ml/L or Propiconazole @ 1 ml/L."
        },
        "preventive_measures": [
            "Treat seeds before nursery sowing.",
            "Ensure proper drainage in chilli beds."
        ],
        "recommended_products": [
            {
                "name": "Score Difenoconazole 25% EC Fungicide",
                "category": "Fungicides",
                "benefit": "Potent curative and systemic action against dieback and anthracnose fruit rot."
            }
        ]
    },
    "chilli_healthy": {
        "crop": "Chilli / Pepper",
        "disease": "Healthy Chilli (No Disease Detected)",
        "is_healthy": True,
        "severity": "None",
        "symptoms": [
            "Glossy, lanceolate green leaves without mottling, curling, or brown spots.",
            "Healthy flowering canopy with firm green developing peppers."
        ],
        "causes": [
            "Balanced micronutrient spray (Zinc, Boron) preventing flower drop."
        ],
        "suggested_actions": [
            "Continue drip fertigation with calcium nitrate to prevent blossom end rot.",
            "Monitor blue sticky traps for chilli thrips."
        ],
        "treatment": {
            "organic": "Foliar spray of Humic-Amino-Fulvic bio-tonic.",
            "chemical": "None required."
        },
        "preventive_measures": [
            "Prophylactic spraying of bio-pesticides against mite and thrips vectors."
        ],
        "recommended_products": [
            {
                "name": "BioVita Seaweed Plant Booster",
                "category": "Organic Fertilizers",
                "benefit": "Enriches flower retention and pepper firmness."
            }
        ]
    },
    "grape_black_rot": {
        "crop": "Grape",
        "disease": "Black Rot (Guignardia bidwellii)",
        "is_healthy": False,
        "severity": "High",
        "symptoms": [
            "Small reddish-brown circular spots on grape leaves with tiny black specks.",
            "Infected berries shrivel into hard, black, wrinkled mummies that cling to vine stems.",
            "Dark elongated cankers on young shoots and canes."
        ],
        "causes": [
            "Fungus: Guignardia bidwellii.",
            "Warm, humid spring weather with frequent precipitation."
        ],
        "suggested_actions": [
            "Prune out mummified berry clusters and cankered canes during winter dormancy.",
            "Cultivate beneath grape trellises to bury diseased leaf litter."
        ],
        "treatment": {
            "organic": "Sulfur wettable powder (80% WP) or Copper Hydroxide spray.",
            "chemical": "Myclobutanil 10% WP or Mancozeb 75% WP @ 2.5 g/L."
        },
        "preventive_measures": [
            "Maintain open vine canopy through regular shoot thinning for airflow."
        ],
        "recommended_products": [
            {
                "name": "Sulfex Wettable Sulfur 80% WP",
                "category": "Fungicides",
                "benefit": "Proven dual action against powdery mildew and black rot."
            }
        ]
    },
    "apple_scab": {
        "crop": "Apple",
        "disease": "Apple Scab (Venturia inaequalis)",
        "is_healthy": False,
        "severity": "High",
        "symptoms": [
            "Olive-green to velvety brown-black spots on upper apple leaf surfaces.",
            "Leaves become distorted, puckered, and drop prematurely.",
            "Developing apple fruit exhibits corky, cracked scabby lesions, rendering fruit unmarketable."
        ],
        "causes": [
            "Fungus: Venturia inaequalis.",
            "Cool, wet spring weather during bud break and petal fall."
        ],
        "suggested_actions": [
            "Rake and destroy fallen apple leaves in autumn or spray urea (5%) to accelerate leaf decomposition."
        ],
        "treatment": {
            "organic": "Lime-sulfur dormant spray or wettable sulfur.",
            "chemical": "Captan 50% WP @ 2.5 g/L or Difenoconazole 25% EC @ 0.3 ml/L."
        },
        "preventive_measures": [
            "Plant scab-resistant cultivars like Prima, Priscilla, or Honeycrisp.",
            "Ensure regular canopy pruning for rapid sun drying."
        ],
        "recommended_products": [
            {
                "name": "Captaf 50% WP Captan Fungicide",
                "category": "Fungicides",
                "benefit": "Industry trusted multi-site protective fungicide for apple orchards."
            }
        ]
    }
}
