// Menu Presets Engine & Indian Salon Industry Benchmark Catalogs
// Specialized for Shiv Unisex Salon & Professional Indian Salon Operators

export const SHIV_OFFICIAL_SERVICES = [
  {
    "id": "srv-1",
    "category": "Hair",
    "name": "Hair Cut",
    "currentMenuPrice": 500,
    "durationMinutes": 35,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-1",
        "quantity": 15
      },
      {
        "productId": "prod-3",
        "quantity": 2
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Precision haircut styled to face profile with wash & blow dry styling",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 330,
      "medium": 400,
      "long": 510,
      "extraLong": 630
    }
  },
  {
    "id": "srv-2",
    "category": "Hair",
    "name": "Curtain Bangs",
    "currentMenuPrice": 50,
    "durationMinutes": 10,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 25,
    "materials": [
      {
        "productId": "prod-3",
        "quantity": 1
      }
    ],
    "description": "Fringe and front curtain framing",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-3",
    "category": "Hair",
    "name": "Hair Wash",
    "currentMenuPrice": 150,
    "durationMinutes": 15,
    "preferredStaffId": "staff-3",
    "targetMarginPercent": 35,
    "materials": [
      {
        "productId": "prod-1",
        "quantity": 20
      },
      {
        "productId": "prod-2",
        "quantity": 10
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Deep cleanse clarifying shampoo & conditioning treatment",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 130,
      "medium": 150,
      "long": 210,
      "extraLong": 250
    }
  },
  {
    "id": "srv-4",
    "category": "Hair",
    "name": "Hair Wash Oily (Extra Charge)",
    "currentMenuPrice": 50,
    "durationMinutes": 5,
    "preferredStaffId": "staff-3",
    "targetMarginPercent": 30,
    "materials": [
      {
        "productId": "prod-1",
        "quantity": 10
      }
    ],
    "description": "Additional clarifying wash for excessively oily or treated scalp",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-5",
    "category": "Hair",
    "name": "Straight Blow Dry",
    "currentMenuPrice": 150,
    "durationMinutes": 20,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-3",
        "quantity": 2
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Thermal paddle / round brush straight blowout",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 180,
      "medium": 210,
      "long": 280,
      "extraLong": 340
    }
  },
  {
    "id": "srv-6",
    "category": "Hair",
    "name": "Straight Blow Dry (With Wash)",
    "currentMenuPrice": 250,
    "regularPrice": 300,
    "durationMinutes": 35,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-1",
        "quantity": 20
      },
      {
        "productId": "prod-2",
        "quantity": 10
      },
      {
        "productId": "prod-3",
        "quantity": 2
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Express shampoo wash + conditioning + straight blow dry bundle (Save ₹50)",
    "gender": "women",
    "isCombo": true,
    "comboServiceIds": [
      "srv-3",
      "srv-5"
    ],
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 320,
      "medium": 380,
      "long": 500,
      "extraLong": 610
    }
  },
  {
    "id": "srv-7",
    "category": "Hair",
    "name": "Ironing / In-Turn / Out-Turn",
    "currentMenuPrice": 200,
    "durationMinutes": 25,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-3",
        "quantity": 3
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Ceramic flat iron styling, sleek straight or inwards/outwards ends",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 220,
      "medium": 270,
      "long": 340,
      "extraLong": 420
    }
  },
  {
    "id": "srv-8",
    "category": "Hair",
    "name": "Ironing / In-Turn / Out-Turn (With Wash)",
    "currentMenuPrice": 300,
    "regularPrice": 350,
    "durationMinutes": 40,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-1",
        "quantity": 20
      },
      {
        "productId": "prod-2",
        "quantity": 10
      },
      {
        "productId": "prod-3",
        "quantity": 3
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Deep hair cleanse + conditioning + ceramic flat iron styling (Save ₹50)",
    "gender": "women",
    "isCombo": true,
    "comboServiceIds": [
      "srv-3",
      "srv-7"
    ],
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 360,
      "medium": 440,
      "long": 570,
      "extraLong": 690
    }
  },
  {
    "id": "srv-9",
    "category": "Hair",
    "name": "Steampod / Tongs",
    "currentMenuPrice": 250,
    "durationMinutes": 30,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-3",
        "quantity": 3
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "L'Oréal Steampod steam styling or curling tongs",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 260,
      "medium": 310,
      "long": 400,
      "extraLong": 480
    }
  },
  {
    "id": "srv-10",
    "category": "Hair",
    "name": "Steampod / Tongs (With Wash)",
    "currentMenuPrice": 350,
    "regularPrice": 400,
    "durationMinutes": 45,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-1",
        "quantity": 20
      },
      {
        "productId": "prod-2",
        "quantity": 10
      },
      {
        "productId": "prod-3",
        "quantity": 3
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Clarifying hair wash + steampod steam glossing or curls (Save ₹50)",
    "gender": "women",
    "isCombo": true,
    "comboServiceIds": [
      "srv-3",
      "srv-9"
    ],
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 390,
      "medium": 480,
      "long": 620,
      "extraLong": 760
    }
  },
  {
    "id": "srv-11",
    "category": "Color",
    "name": "Root - Touch Up",
    "currentMenuPrice": 850,
    "durationMinutes": 50,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-4",
        "quantity": 30
      },
      {
        "productId": "prod-5",
        "quantity": 45
      },
      {
        "productId": "prod-1",
        "quantity": 25
      },
      {
        "productId": "prod-2",
        "quantity": 15
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Grey coverage / root touch up up to 1.5 inches",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 690,
      "medium": 860,
      "long": 1180,
      "extraLong": 1460
    }
  },
  {
    "id": "srv-12",
    "category": "Color",
    "name": "Global Color",
    "currentMenuPrice": 1500,
    "durationMinutes": 90,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-4",
        "quantity": 70
      },
      {
        "productId": "prod-5",
        "quantity": 105
      },
      {
        "productId": "prod-1",
        "quantity": 35
      },
      {
        "productId": "prod-2",
        "quantity": 25
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Full head rich global color application",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 1520,
      "medium": 1910,
      "long": 2600,
      "extraLong": 3220
    }
  },
  {
    "id": "srv-13",
    "category": "Color",
    "name": "Highlight Pen Stick",
    "currentMenuPrice": 300,
    "durationMinutes": 30,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-6",
        "quantity": 15
      },
      {
        "productId": "prod-5",
        "quantity": 30
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Per streak / pen stick highlight foil",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 320,
      "medium": 390,
      "long": 510,
      "extraLong": 620
    }
  },
  {
    "id": "srv-14",
    "category": "Color",
    "name": "Keratin Spa",
    "currentMenuPrice": 1200,
    "durationMinutes": 60,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-7",
        "quantity": 25
      },
      {
        "productId": "prod-11",
        "quantity": 40
      },
      {
        "productId": "prod-1",
        "quantity": 25
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Deep conditioning keratin infused hair spa",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 920,
      "medium": 1150,
      "long": 1550,
      "extraLong": 1920
    }
  },
  {
    "id": "srv-15",
    "category": "Hair Spa",
    "name": "Hair Spa",
    "currentMenuPrice": 850,
    "durationMinutes": 50,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-11",
        "quantity": 50
      },
      {
        "productId": "prod-1",
        "quantity": 25
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Revitalizing classic hair spa with steam & scalp massage",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 510,
      "medium": 620,
      "long": 810,
      "extraLong": 1000
    }
  },
  {
    "id": "srv-16",
    "category": "Hair Spa",
    "name": "Sealer Treatment",
    "currentMenuPrice": 500,
    "durationMinutes": 30,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-2",
        "quantity": 30
      },
      {
        "productId": "prod-3",
        "quantity": 5
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Cuticle sealing gloss treatment after chemical service",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 340,
      "medium": 420,
      "long": 560,
      "extraLong": 690
    }
  },
  {
    "id": "srv-17",
    "category": "Hair Spa",
    "name": "Pro-Longer Treatment",
    "currentMenuPrice": 600,
    "durationMinutes": 35,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-11",
        "quantity": 35
      },
      {
        "productId": "prod-3",
        "quantity": 5
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "L'Oréal Pro-Longer ends filling concentrate",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 440,
      "medium": 540,
      "long": 720,
      "extraLong": 890
    }
  },
  {
    "id": "srv-18",
    "category": "Hair Spa",
    "name": "Absolute Treatment",
    "currentMenuPrice": 1300,
    "durationMinutes": 60,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-11",
        "quantity": 60
      },
      {
        "productId": "prod-12",
        "quantity": 1
      },
      {
        "productId": "prod-1",
        "quantity": 30
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Absolute repair intense lipidic hair recovery",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 1000,
      "medium": 1250,
      "long": 1690,
      "extraLong": 2090
    }
  },
  {
    "id": "srv-19",
    "category": "Hair Spa",
    "name": "Dandruff Treatment",
    "currentMenuPrice": 500,
    "durationMinutes": 35,
    "preferredStaffId": "staff-2",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-12",
        "quantity": 1
      },
      {
        "productId": "prod-1",
        "quantity": 25
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Zinc pyrithione purifying scalp detox",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 500,
      "medium": 620,
      "long": 840,
      "extraLong": 1050
    }
  },
  {
    "id": "srv-20",
    "category": "Treatments",
    "name": "Kera-Smooth",
    "currentMenuPrice": 4000,
    "durationMinutes": 150,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-7",
        "quantity": 50
      },
      {
        "productId": "prod-10",
        "quantity": 40
      },
      {
        "productId": "prod-1",
        "quantity": 35
      },
      {
        "productId": "prod-3",
        "quantity": 5
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Hybrid keratin smoothening for frizz-free manageable hair",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 2360,
      "medium": 2930,
      "long": 3940,
      "extraLong": 4870
    }
  },
  {
    "id": "srv-21",
    "category": "Treatments",
    "name": "Straightening",
    "currentMenuPrice": 4500,
    "durationMinutes": 180,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-10",
        "quantity": 110
      },
      {
        "productId": "prod-1",
        "quantity": 40
      },
      {
        "productId": "prod-2",
        "quantity": 25
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Permanent sleek straight hair transformation",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 2380,
      "medium": 2920,
      "long": 3850,
      "extraLong": 4730
    }
  },
  {
    "id": "srv-22",
    "category": "Treatments",
    "name": "Rebonding",
    "currentMenuPrice": 5000,
    "durationMinutes": 195,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-10",
        "quantity": 130
      },
      {
        "productId": "prod-1",
        "quantity": 45
      },
      {
        "productId": "prod-2",
        "quantity": 30
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "High-intensity structural rebonding for stubborn curls",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 2650,
      "medium": 3250,
      "long": 4300,
      "extraLong": 5290
    }
  },
  {
    "id": "srv-23",
    "category": "Treatments",
    "name": "Pro Keratin",
    "currentMenuPrice": 2500,
    "durationMinutes": 110,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-7",
        "quantity": 45
      },
      {
        "productId": "prod-1",
        "quantity": 30
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Pro-Keratin intense protein infusion & shine",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 1650,
      "medium": 2040,
      "long": 2730,
      "extraLong": 3360
    }
  },
  {
    "id": "srv-24",
    "category": "Treatments",
    "name": "Blue Tox",
    "currentMenuPrice": 3500,
    "durationMinutes": 120,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-8",
        "quantity": 50
      },
      {
        "productId": "prod-1",
        "quantity": 30
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Anti-brass toner & botox nourishment for colored hair",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 1860,
      "medium": 2310,
      "long": 3100,
      "extraLong": 3840
    }
  },
  {
    "id": "srv-25",
    "category": "Treatments",
    "name": "Botox",
    "currentMenuPrice": 4000,
    "durationMinutes": 135,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-8",
        "quantity": 60
      },
      {
        "productId": "prod-1",
        "quantity": 35
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Hair botox deep anti-aging and fiber replenishment",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 2150,
      "medium": 2670,
      "long": 3590,
      "extraLong": 4440
    }
  },
  {
    "id": "srv-26",
    "category": "Treatments",
    "name": "Nano Plastia",
    "currentMenuPrice": 4500,
    "durationMinutes": 160,
    "preferredStaffId": "staff-1",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-9",
        "quantity": 65
      },
      {
        "productId": "prod-1",
        "quantity": 35
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Formaldehyde-free nanoplastia organic hair straightening",
    "gender": "women",
    "hasHairLengthMatrix": true,
    "lengthTiers": {
      "short": 2590,
      "medium": 3230,
      "long": 4340,
      "extraLong": 5380
    }
  },
  {
    "id": "srv-27",
    "category": "Facial",
    "name": "O3+ Cleanup",
    "currentMenuPrice": 800,
    "durationMinutes": 35,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-13",
        "quantity": 0.5
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "O3+ rapid skin detox, blackhead extraction & glowing cleanup",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-28",
    "category": "Facial",
    "name": "O3+ Facial",
    "currentMenuPrice": 1500,
    "durationMinutes": 60,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-13",
        "quantity": 1
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Complete 6-step bridal & luxury O3+ radiance facial",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-29",
    "category": "Facial",
    "name": "Lotus Facial",
    "currentMenuPrice": 1000,
    "durationMinutes": 50,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-14",
        "quantity": 1
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Lotus Herbals natural botanical rejuvenation facial",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-30",
    "category": "Facial",
    "name": "Lotus Cleanup",
    "currentMenuPrice": 700,
    "durationMinutes": 30,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-14",
        "quantity": 0.5
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Lotus quick herbal purifying cleanup",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-31",
    "category": "D-Tan",
    "name": "D-Tan Face",
    "currentMenuPrice": 200,
    "durationMinutes": 20,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 15
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Sun tan removal for facial skin",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-32",
    "category": "D-Tan",
    "name": "D-Tan Face-Neck",
    "currentMenuPrice": 300,
    "durationMinutes": 25,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 25
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "D-Tan for face & neck neckline",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-33",
    "category": "D-Tan",
    "name": "D-Tan Under Arms",
    "currentMenuPrice": 200,
    "durationMinutes": 15,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 15
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Underarm pigmentation lightening",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-34",
    "category": "D-Tan",
    "name": "D-Tan Half Arms",
    "currentMenuPrice": 275,
    "durationMinutes": 20,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 30
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Half arms elbow tan clearing",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-35",
    "category": "D-Tan",
    "name": "D-Tan Full Arms",
    "currentMenuPrice": 550,
    "durationMinutes": 35,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 60
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Full arms de-tan therapy",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-36",
    "category": "D-Tan",
    "name": "D-Tan Half Legs",
    "currentMenuPrice": 350,
    "durationMinutes": 25,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 45
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Half legs de-tan",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-37",
    "category": "D-Tan",
    "name": "D-Tan Full Legs",
    "currentMenuPrice": 700,
    "durationMinutes": 45,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 85
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Complete full legs de-tan",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-38",
    "category": "D-Tan",
    "name": "D-Tan Half Back",
    "currentMenuPrice": 200,
    "durationMinutes": 20,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 30
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Upper back de-tan",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-39",
    "category": "D-Tan",
    "name": "D-Tan Full Back",
    "currentMenuPrice": 400,
    "durationMinutes": 30,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 60
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Full back tan removal",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-40",
    "category": "D-Tan",
    "name": "D-Tan Full Body",
    "currentMenuPrice": 3000,
    "durationMinutes": 90,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 220
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Comprehensive head-to-toe full body de-tan",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-41",
    "category": "D-Tan",
    "name": "D-Tan Stomach",
    "currentMenuPrice": 200,
    "durationMinutes": 20,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-15",
        "quantity": 30
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Midriff / stomach tan removal",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-42",
    "category": "Brazilian Wax",
    "name": "Brazilian Wax Upper Lips",
    "currentMenuPrice": 50,
    "durationMinutes": 8,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-16",
        "quantity": 10
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Gentle hard wax for upper lips",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-43",
    "category": "Brazilian Wax",
    "name": "Brazilian Wax Chin",
    "currentMenuPrice": 50,
    "durationMinutes": 8,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-16",
        "quantity": 10
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Chin waxing with Brazilian peel-off wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-44",
    "category": "Brazilian Wax",
    "name": "Brazilian Wax Fore Head",
    "currentMenuPrice": 70,
    "durationMinutes": 10,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-16",
        "quantity": 15
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Forehead waxing",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-45",
    "category": "Brazilian Wax",
    "name": "Brazilian Wax Side Locks",
    "currentMenuPrice": 80,
    "durationMinutes": 12,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-16",
        "quantity": 15
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Side locks waxing",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-46",
    "category": "Brazilian Wax",
    "name": "Brazilian Wax Jaw Lines",
    "currentMenuPrice": 80,
    "durationMinutes": 12,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-16",
        "quantity": 15
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Jawline shaping wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-47",
    "category": "Brazilian Wax",
    "name": "Brazilian Wax Under Arms",
    "currentMenuPrice": 150,
    "durationMinutes": 15,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-16",
        "quantity": 25
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Underarm Brazilian hard wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-48",
    "category": "Brazilian Wax",
    "name": "Brazilian Wax Bikini",
    "currentMenuPrice": 1500,
    "durationMinutes": 45,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 50,
    "materials": [
      {
        "productId": "prod-16",
        "quantity": 75
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Full bikini intimate Brazilian waxing",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-49",
    "category": "Brazilian Wax",
    "name": "Brazilian Wax Full Face",
    "currentMenuPrice": 300,
    "durationMinutes": 25,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-16",
        "quantity": 40
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Full face Brazilian peel-off wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-50",
    "category": "Lipo Wax",
    "name": "Lipo Wax Under Arms",
    "currentMenuPrice": 100,
    "durationMinutes": 12,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 20
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Rica lipo underarms wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-51",
    "category": "Lipo Wax",
    "name": "Lipo Wax Full Arms",
    "currentMenuPrice": 250,
    "durationMinutes": 25,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 60
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Rica lipo full arms wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-52",
    "category": "Lipo Wax",
    "name": "Lipo Wax Stomach",
    "currentMenuPrice": 300,
    "durationMinutes": 20,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 50
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Lipo wax stomach",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-53",
    "category": "Lipo Wax",
    "name": "Lipo Wax Half Front / Back",
    "currentMenuPrice": 200,
    "durationMinutes": 20,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 45
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Half front or back lipo wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-54",
    "category": "Lipo Wax",
    "name": "Lipo Wax Full Front / Back",
    "currentMenuPrice": 400,
    "durationMinutes": 35,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 90
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Full front or full back lipo wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-55",
    "category": "Lipo Wax",
    "name": "Lipo Wax Half Legs",
    "currentMenuPrice": 250,
    "durationMinutes": 25,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 50
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Half legs lipo wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-56",
    "category": "Lipo Wax",
    "name": "Lipo Wax Full Legs",
    "currentMenuPrice": 500,
    "durationMinutes": 40,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 95
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Full legs lipo wax",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-57",
    "category": "Lipo Wax",
    "name": "Lipo Wax Bikini",
    "currentMenuPrice": 1000,
    "durationMinutes": 35,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 60
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Lipo wax bikini",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-58",
    "category": "Lipo Wax",
    "name": "Lipo Wax Full Body (Face & Bikini Not Included)",
    "currentMenuPrice": 2000,
    "durationMinutes": 75,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-17",
        "quantity": 240
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Full body waxing with lipo wax (excludes face & bikini)",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-59",
    "category": "Cream Wax",
    "name": "Cream Wax Under Arms",
    "currentMenuPrice": 50,
    "durationMinutes": 10,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 25
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Normal honey/cream wax underarms",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-60",
    "category": "Cream Wax",
    "name": "Cream Wax Full Arms",
    "currentMenuPrice": 150,
    "durationMinutes": 20,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 65
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Cream wax full arms",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-61",
    "category": "Cream Wax",
    "name": "Cream Wax Stomach",
    "currentMenuPrice": 200,
    "durationMinutes": 18,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 50
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Cream wax stomach",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-62",
    "category": "Cream Wax",
    "name": "Cream Wax Half Front / Back",
    "currentMenuPrice": 150,
    "durationMinutes": 18,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 45
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Cream wax half front/back",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-63",
    "category": "Cream Wax",
    "name": "Cream Wax Full Front / Back",
    "currentMenuPrice": 300,
    "durationMinutes": 30,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 90
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Cream wax full front/back",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-64",
    "category": "Cream Wax",
    "name": "Cream Wax Half Legs",
    "currentMenuPrice": 150,
    "durationMinutes": 20,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 50
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Cream wax half legs",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-65",
    "category": "Cream Wax",
    "name": "Cream Wax Full Legs",
    "currentMenuPrice": 300,
    "durationMinutes": 35,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 100
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Cream wax full legs",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-66",
    "category": "Cream Wax",
    "name": "Cream Wax Bikini",
    "currentMenuPrice": 700,
    "durationMinutes": 30,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 60
      },
      {
        "productId": "prod-20",
        "quantity": 1
      }
    ],
    "description": "Cream wax bikini",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-67",
    "category": "Cream Wax",
    "name": "Cream Wax Full Body (Face & Bikini Not Included)",
    "currentMenuPrice": 1500,
    "durationMinutes": 70,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-18",
        "quantity": 250
      },
      {
        "productId": "prod-20",
        "quantity": 2
      }
    ],
    "description": "Cream wax full body (excludes face & bikini)",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-68",
    "category": "Threading",
    "name": "Threading Upper Lips",
    "currentMenuPrice": 20,
    "durationMinutes": 5,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-19",
        "quantity": 1
      }
    ],
    "description": "Precise cotton threading for upper lips",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-69",
    "category": "Threading",
    "name": "Threading Chin",
    "currentMenuPrice": 20,
    "durationMinutes": 5,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-19",
        "quantity": 1
      }
    ],
    "description": "Chin threading",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-70",
    "category": "Threading",
    "name": "Threading Fore Head",
    "currentMenuPrice": 30,
    "durationMinutes": 8,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-19",
        "quantity": 1
      }
    ],
    "description": "Forehead hairline threading",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-71",
    "category": "Threading",
    "name": "Threading Side Locks",
    "currentMenuPrice": 40,
    "durationMinutes": 10,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-19",
        "quantity": 1
      }
    ],
    "description": "Side locks threading",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-72",
    "category": "Threading",
    "name": "Threading Jaw Lines",
    "currentMenuPrice": 50,
    "durationMinutes": 10,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-19",
        "quantity": 1
      }
    ],
    "description": "Jawline threading",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-73",
    "category": "Threading",
    "name": "Threading Eye-Brows",
    "currentMenuPrice": 50,
    "durationMinutes": 10,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 40,
    "materials": [
      {
        "productId": "prod-19",
        "quantity": 1
      }
    ],
    "description": "Arch definition eyebrow shaping",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-74",
    "category": "Threading",
    "name": "Threading Full Face",
    "currentMenuPrice": 200,
    "durationMinutes": 25,
    "preferredStaffId": "staff-4",
    "targetMarginPercent": 45,
    "materials": [
      {
        "productId": "prod-19",
        "quantity": 2
      }
    ],
    "description": "Full face hair removal by threading",
    "gender": "women",
    "hasHairLengthMatrix": false
  }
];

export const MENU_PRESETS = Object.freeze({
  'shiv-official': Object.freeze({
    id: 'shiv-official',
    title: 'Shiv Unisex Salon (Official Rate Card 2026)',
    seasonTag: 'Official Rate Card',
    badgeColor: 'gold',
    icon: 'Sparkles',
    author: 'Paresh Sharma (Lead Hair Dresser)',
    description: 'Exact verified recreation of official Shiv Unisex Salon rate card. Features hair length matrix pricing (*), With Wash combos, chemical treatments, waxing, and beauty services.',
    targetMarket: "Women's Luxury Hair, Skin & Body Salon",
    services: SHIV_OFFICIAL_SERVICES,
  }),

  'indian-wedding-festive': Object.freeze({
    id: 'indian-wedding-festive',
    title: 'Indian Wedding & Festive Luxury Menu',
    seasonTag: 'Wedding & Festive Rush',
    badgeColor: 'rose',
    icon: 'Award',
    author: 'Indian Salon Expert Network',
    description: 'High-ticket bridal & groom luxury packages, O3+ Bridal Glow facial, Global Balayage, Kera-Smooth luxury treatments, and full-body D-Tan polishing.',
    targetMarket: 'Premium Bridal, Groom & Festive Clients',
    services: [
      ...SHIV_OFFICIAL_SERVICES.filter((s) => s.currentMenuPrice >= 500),
      {
        id: 'festive-1',
        category: 'Facial',
        name: 'O3+ Bridal Glow Luxury Treatment',
        currentMenuPrice: 2800,
        durationMinutes: 75,
        handsOnMinutes: 65,
        preferredStaffId: 'staff-4',
        targetMarginPercent: 45,
        gender: 'women',
        hasHairLengthMatrix: false,
        materials: [{ productId: 'prod-13', quantity: 1 }, { productId: 'prod-20', quantity: 1 }],
        description: 'Intense oxygenating multi-step whitening & 24K gold radiance bridal treatment',
      },
      {
        id: 'festive-2',
        category: 'Hair',
        name: 'Bridal Hair Balayage & Gloss Finish',
        currentMenuPrice: 3800,
        durationMinutes: 120,
        handsOnMinutes: 90,
        preferredStaffId: 'staff-1',
        targetMarginPercent: 45,
        gender: 'women',
        hasHairLengthMatrix: true,
        lengthTiers: { short: 3000, medium: 3800, long: 5100, extraLong: 6400 },
        materials: [{ productId: 'prod-4', quantity: 90 }, { productId: 'prod-5', quantity: 90 }, { productId: 'prod-20', quantity: 1 }],
        description: 'Dimensional French balayage blending with acid-shine gloss glaze (* hair length matters)',
      },
      {
        id: 'festive-3',
        category: 'D-Tan',
        name: 'Pre-Bridal Full Body Polishing + D-Tan Combo',
        currentMenuPrice: 4500,
        durationMinutes: 110,
        handsOnMinutes: 95,
        preferredStaffId: 'staff-4',
        targetMarginPercent: 45,
        gender: 'women',
        isCombo: true,
        comboServiceIds: ['srv-40'],
        hasHairLengthMatrix: false,
        materials: [{ productId: 'prod-15', quantity: 300 }, { productId: 'prod-20', quantity: 1 }],
        description: 'Full body walnut scrub exfoliation + Sara de-tan pack + aroma hydrator',
      },
    ],
  }),

  'summer-tan-defense': Object.freeze({
    id: 'summer-tan-defense',
    title: 'Summer Sun & Tan-Defense Menu',
    seasonTag: 'Summer Special',
    badgeColor: 'amber',
    icon: 'Sun',
    author: 'Indian Salon Expert Network',
    description: 'Optimized for high summer footfall (April–July). Focuses on intensive Raaga/Sara D-Tan packs, Lotus Tan Clear facials, cooling stripless waxing, and mint ice scalp detox spas.',
    targetMarket: 'Sun Protection & Rapid Tan Reversal',
    services: [
      ...SHIV_OFFICIAL_SERVICES.filter((s) => s.category === 'D-Tan' || s.category === 'Facial' || s.category.includes('Wax')),
      {
        id: 'summer-1',
        category: 'Hair Spa',
        name: 'Ice-Cool Mint Scalp Detox Spa',
        currentMenuPrice: 750,
        durationMinutes: 40,
        handsOnMinutes: 30,
        preferredStaffId: 'staff-3',
        targetMarginPercent: 40,
        gender: 'women',
        hasHairLengthMatrix: false,
        materials: [{ productId: 'prod-7', quantity: 35 }, { productId: 'prod-20', quantity: 1 }],
        description: 'Menthol-infused anti-sweat scalp clarifying bath with ice towel therapy',
      },
      {
        id: 'summer-2',
        category: 'D-Tan',
        name: 'Summer Tan Buster (Face + Arms + Neck)',
        currentMenuPrice: 900,
        durationMinutes: 50,
        handsOnMinutes: 40,
        preferredStaffId: 'staff-4',
        targetMarginPercent: 40,
        gender: 'women',
        isCombo: true,
        comboServiceIds: ['srv-32', 'srv-35'],
        hasHairLengthMatrix: false,
        materials: [{ productId: 'prod-15', quantity: 90 }, { productId: 'prod-20', quantity: 1 }],
        description: 'Express sun tan recovery for exposed face, neck, and arms (Save ₹200)',
      },
    ],
  }),

  'monsoon-scalp-repair': Object.freeze({
    id: 'monsoon-scalp-repair',
    title: 'Monsoon Scalp Repair & Anti-Frizz Menu',
    seasonTag: 'Monsoon Special',
    badgeColor: 'blue',
    icon: 'CloudRain',
    author: 'Indian Salon Expert Network',
    description: 'Tackles monsoon humidity, scalp buildup, and hair frizz. Highlights Anti-Dandruff intensive scrubs, Nanoplastia anti-frizz smoothing, Hair Fall defense, and quick blowout bundles.',
    targetMarket: 'Scalp Health & Humidity Anti-Frizz',
    services: [
      ...SHIV_OFFICIAL_SERVICES.filter((s) => s.category === 'Treatments' || s.category === 'Hair Spa' || s.name.includes('Wash') || s.name.includes('Blow Dry')),
      {
        id: 'monsoon-1',
        category: 'Hair Spa',
        name: 'Monsoon Anti-Fungal Scalp Scrub & Shield',
        currentMenuPrice: 950,
        durationMinutes: 45,
        handsOnMinutes: 35,
        preferredStaffId: 'staff-3',
        targetMarginPercent: 40,
        gender: 'women',
        hasHairLengthMatrix: false,
        materials: [{ productId: 'prod-1', quantity: 25 }, { productId: 'prod-8', quantity: 1 }, { productId: 'prod-20', quantity: 1 }],
        description: 'Tea tree & salicylic acid clarifying scalp exfoliation with ozone steamer',
      },
      {
        id: 'monsoon-2',
        category: 'Treatments',
        name: 'Express Anti-Frizz Humidity Shield Blowout',
        currentMenuPrice: 850,
        durationMinutes: 45,
        handsOnMinutes: 40,
        preferredStaffId: 'staff-2',
        targetMarginPercent: 38,
        gender: 'women',
        hasHairLengthMatrix: true,
        lengthTiers: { short: 710, medium: 850, long: 1110, extraLong: 1350 },
        materials: [{ productId: 'prod-3', quantity: 4 }, { productId: 'prod-20', quantity: 1 }],
        description: 'Waterproof polymer heat sealing blow dry lasting up to 3 hair washes',
      },
    ],
  }),

  'metro-everyday-value': Object.freeze({
    id: 'metro-everyday-value',
    title: 'Metro Everyday Value Menu',
    seasonTag: 'Everyday Standard',
    badgeColor: 'emerald',
    icon: 'Scissors',
    author: 'Indian Salon Expert Network',
    description: 'Engineered for high chair velocity and fast seat turnover in Indian cities. Classic cuts, express cleanups, root touch-ups, threading, and strip waxing.',
    targetMarket: 'High-Turnover Daily Walk-ins & Regulars',
    services: [
      ...SHIV_OFFICIAL_SERVICES.filter((s) => s.currentMenuPrice <= 1500),
    ],
  }),
});

export const DEFAULT_PRESET_ID = 'shiv-official';

export function loadCustomPresets() {
  try {
    const raw = localStorage.getItem('salonprice_custom_presets_v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomPreset(preset) {
  try {
    if (!preset || !preset.title || !Array.isArray(preset.services)) return false;
    const existing = loadCustomPresets();
    const id = preset.id || 'preset-custom-' + Date.now();
    const newPreset = {
      ...preset,
      id,
      seasonTag: preset.seasonTag || 'Custom Preset',
      badgeColor: preset.badgeColor || 'gold',
      author: preset.author || 'Salon Owner',
      isCustom: true,
      updatedAt: Date.now(),
    };
    const filtered = existing.filter((p) => p.id !== id);
    const updated = [newPreset, ...filtered];
    localStorage.setItem('salonprice_custom_presets_v1', JSON.stringify(updated));
    return newPreset;
  } catch {
    return false;
  }
}

export function deleteCustomPreset(presetId) {
  try {
    const existing = loadCustomPresets();
    const updated = existing.filter((p) => p.id !== presetId);
    localStorage.setItem('salonprice_custom_presets_v1', JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
}
