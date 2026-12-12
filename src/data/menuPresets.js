// Starter and seasonal service menus
// The original preset ID remains stable for existing menus and backups.

export const STARTER_SERVICES = [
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
    "description": "Wash, cut and blow-dry. The base price is for a 35-minute appointment.",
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
    "description": "Trim the fringe and shape the front sections.",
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
    "description": "Shampoo, conditioning and rinse. Styling is separate.",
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
    "name": "Extra Hair Wash",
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
    "description": "Add a second wash to an existing service.",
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
    "description": "Brush and blow-dry clean, damp hair for a smooth finish.",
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
    "description": "Shampoo, condition and blow-dry with a brush.",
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
    "name": "Hair Ironing",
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
    "description": "Flat-iron finish with straight, turned-in or flicked-out ends.",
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
    "name": "Hair Ironing (With Wash)",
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
    "description": "Wash and condition before styling with a flat iron.",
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
    "name": "Steam Styling or Curling Tongs",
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
    "description": "Choose a steam-straightened finish or curls with tongs.",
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
    "name": "Steam Styling or Curling Tongs (With Wash)",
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
    "description": "Shampoo and condition before steam styling or curls.",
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
    "name": "Root Touch-Up",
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
    "description": "Apply colour to regrowth, then rinse and condition.",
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
    "name": "Global Colour",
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
    "description": "Apply a single shade from roots to ends. Check the length tier first.",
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
    "name": "Highlights per Foil",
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
    "description": "The listed price covers one foil. Confirm the number before quoting.",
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
    "description": "A conditioning session with a keratin mask and rinse.",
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
    "description": "Shampoo, scalp massage and a conditioning cream with steam.",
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
    "description": "A gloss finish after a colour or texture service.",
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
    "description": "A conditioning treatment for the lengths and ends.",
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
    "description": "A longer conditioning session with a mask and rinse.",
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
    "name": "Scalp Care Spa",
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
    "description": "A cleansing wash and a scalp care ampoule.",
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
    "description": "A keratin smoothing service with time for processing and styling.",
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
    "description": "Straightening cream, processing, neutralising and styling.",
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
    "description": "A longer straightening appointment with processing and a final style.",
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
    "description": "Keratin conditioning with a smooth, heat-styled finish.",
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
    "description": "A toning and conditioning service for coloured hair.",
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
    "name": "Hair Botox",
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
    "description": "A hair mask and smoothing finish. This is a cosmetic hair service.",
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
    "name": "Nanoplastia",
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
    "description": "A smoothing treatment with separate application and processing time.",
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
    "name": "Radiance Cleanup",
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
    "description": "A short cleanse and mask using half a radiance kit.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-28",
    "category": "Facial",
    "name": "Radiance Facial",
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
    "description": "A full radiance kit for cleansing, massage and a mask.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-29",
    "category": "Facial",
    "name": "Classic Facial",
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
    "description": "A full classic kit for cleansing, massage and a mask.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-30",
    "category": "Facial",
    "name": "Classic Cleanup",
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
    "description": "A shorter cleanse and mask using half a classic kit.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-31",
    "category": "D-Tan",
    "name": "D-Tan · Face",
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
    "description": "D-Tan cream application and removal for the face.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-32",
    "category": "D-Tan",
    "name": "D-Tan · Face and Neck",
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
    "description": "D-Tan cream application and removal for the face and neck.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-33",
    "category": "D-Tan",
    "name": "D-Tan · Underarms",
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
    "description": "D-Tan cream application and removal for the underarms.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-34",
    "category": "D-Tan",
    "name": "D-Tan · Half Arms",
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
    "description": "D-Tan cream application and removal for the half arms.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-35",
    "category": "D-Tan",
    "name": "D-Tan · Full Arms",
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
    "description": "D-Tan cream application and removal for the full arms.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-36",
    "category": "D-Tan",
    "name": "D-Tan · Half Legs",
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
    "description": "D-Tan cream application and removal for the half legs.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-37",
    "category": "D-Tan",
    "name": "D-Tan · Full Legs",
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
    "description": "D-Tan cream application and removal for the full legs.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-38",
    "category": "D-Tan",
    "name": "D-Tan · Upper Back",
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
    "description": "D-Tan cream application and removal for the upper back.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-39",
    "category": "D-Tan",
    "name": "D-Tan · Full Back",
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
    "description": "D-Tan cream application and removal for the full back.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-40",
    "category": "D-Tan",
    "name": "D-Tan · Full Body",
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
    "description": "D-Tan cream application and removal for the full body.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-41",
    "category": "D-Tan",
    "name": "D-Tan · Stomach",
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
    "description": "D-Tan cream application and removal for the stomach.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-42",
    "category": "Brazilian Wax",
    "name": "Hard Wax · Upper Lip",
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
    "description": "Peel-off wax for the upper lip.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-43",
    "category": "Brazilian Wax",
    "name": "Hard Wax · Chin",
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
    "description": "Peel-off wax for the chin.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-44",
    "category": "Brazilian Wax",
    "name": "Hard Wax · Forehead",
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
    "description": "Peel-off wax for the forehead.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-45",
    "category": "Brazilian Wax",
    "name": "Hard Wax · Sides of Face",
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
    "description": "Peel-off wax for the sides of face.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-46",
    "category": "Brazilian Wax",
    "name": "Hard Wax · Jawline",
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
    "description": "Peel-off wax for the jawline.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-47",
    "category": "Brazilian Wax",
    "name": "Hard Wax · Underarms",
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
    "description": "Peel-off wax for the underarms.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-48",
    "category": "Brazilian Wax",
    "name": "Hard Wax · Bikini",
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
    "description": "Peel-off wax for the bikini area.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-49",
    "category": "Brazilian Wax",
    "name": "Hard Wax · Full Face",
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
    "description": "Peel-off wax for the full face.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-50",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Underarms",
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
    "description": "Liposoluble wax for the underarms.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-51",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Full Arms",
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
    "description": "Liposoluble wax for the full arms.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-52",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Stomach",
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
    "description": "Liposoluble wax for the stomach.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-53",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Half Front or Back",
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
    "description": "Liposoluble wax for the half front or back.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-54",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Full Front or Back",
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
    "description": "Liposoluble wax for the full front or back.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-55",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Half Legs",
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
    "description": "Liposoluble wax for the half legs.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-56",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Full Legs",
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
    "description": "Liposoluble wax for the full legs.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-57",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Bikini",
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
    "description": "Liposoluble wax for the bikini area.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-58",
    "category": "Lipo Wax",
    "name": "Lipo Wax · Full Body",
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
    "description": "Liposoluble wax for the body, excluding the face and bikini area.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-59",
    "category": "Cream Wax",
    "name": "Cream Wax · Underarms",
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
    "description": "Cream wax for the underarms.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-60",
    "category": "Cream Wax",
    "name": "Cream Wax · Full Arms",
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
    "description": "Cream wax for the full arms.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-61",
    "category": "Cream Wax",
    "name": "Cream Wax · Stomach",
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
    "description": "Cream wax for the stomach.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-62",
    "category": "Cream Wax",
    "name": "Cream Wax · Half Front or Back",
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
    "description": "Cream wax for the half front or back.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-63",
    "category": "Cream Wax",
    "name": "Cream Wax · Full Front or Back",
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
    "description": "Cream wax for the full front or back.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-64",
    "category": "Cream Wax",
    "name": "Cream Wax · Half Legs",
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
    "description": "Cream wax for the half legs.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-65",
    "category": "Cream Wax",
    "name": "Cream Wax · Full Legs",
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
    "description": "Cream wax for the full legs.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-66",
    "category": "Cream Wax",
    "name": "Cream Wax · Bikini",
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
    "description": "Cream wax for the bikini area.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-67",
    "category": "Cream Wax",
    "name": "Cream Wax · Full Body",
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
    "description": "Cream wax for the body, excluding the face and bikini area.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-68",
    "category": "Threading",
    "name": "Threading · Upper Lip",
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
    "description": "Cotton threading for the upper lip.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-69",
    "category": "Threading",
    "name": "Threading · Chin",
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
    "description": "Cotton threading for the chin.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-70",
    "category": "Threading",
    "name": "Threading · Forehead",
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
    "description": "Cotton threading for the forehead.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-71",
    "category": "Threading",
    "name": "Threading · Sides of Face",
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
    "description": "Cotton threading for the sides of face.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-72",
    "category": "Threading",
    "name": "Threading · Jawline",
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
    "description": "Cotton threading for the jawline.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-73",
    "category": "Threading",
    "name": "Threading · Eyebrows",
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
    "description": "Cotton threading for the eyebrows.",
    "gender": "women",
    "hasHairLengthMatrix": false
  },
  {
    "id": "srv-74",
    "category": "Threading",
    "name": "Threading · Full Face",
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
    "description": "Cotton threading for the full face.",
    "gender": "women",
    "hasHairLengthMatrix": false
  }
];

export const MENU_PRESETS = Object.freeze({
  'shiv-official': Object.freeze({
    id: 'shiv-official',
    title: "Sample Salon",
    seasonTag: "Starter menu",
    badgeColor: 'gold',
    icon: 'Sparkles',
    author: 'Salon Studio Pro',
    description: "74 services across hair, colour, facials, waxing and threading. Includes length options and recipes.",
    targetMarket: "Everyday salon visits",
    services: STARTER_SERVICES,
  }),

  'indian-wedding-festive': Object.freeze({
    id: 'indian-wedding-festive',
    title: "Wedding and occasion services",
    seasonTag: "Wedding season",
    badgeColor: 'rose',
    icon: 'Award',
    author: 'Salon Studio Pro',
    description: "Services from ₹500 plus a bridal facial, balayage and a body treatment.",
    targetMarket: "Bridal and occasion bookings",
    services: [
      ...STARTER_SERVICES.filter((s) => s.currentMenuPrice >= 500),
      {
        id: 'festive-1',
        category: 'Facial',
        name: "Bridal Radiance Facial",
        currentMenuPrice: 2800,
        durationMinutes: 75,
        handsOnMinutes: 65,
        preferredStaffId: 'staff-4',
        targetMarginPercent: 45,
        gender: 'women',
        hasHairLengthMatrix: false,
        materials: [{ productId: 'prod-13', quantity: 1 }, { productId: 'prod-20', quantity: 1 }],
        description: "A 75-minute facial with cleansing, massage and a mask.",
      },
      {
        id: 'festive-2',
        category: 'Hair',
        name: "Bridal Balayage and Gloss",
        currentMenuPrice: 3800,
        durationMinutes: 120,
        handsOnMinutes: 90,
        preferredStaffId: 'staff-1',
        targetMarginPercent: 45,
        gender: 'women',
        hasHairLengthMatrix: true,
        lengthTiers: { short: 3000, medium: 3800, long: 5100, extraLong: 6400 },
        materials: [{ productId: 'prod-4', quantity: 90 }, { productId: 'prod-5', quantity: 90 }, { productId: 'prod-20', quantity: 1 }],
        description: "Hand-painted colour with a gloss finish. Select a length before quoting.",
      },
      {
        id: 'festive-3',
        category: 'D-Tan',
        name: "Bridal Body Polish and D-Tan",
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
        description: "Body polishing followed by a D-Tan application.",
      },
    ],
  }),

  'summer-tan-defense': Object.freeze({
    id: 'summer-tan-defense',
    title: "Summer skin and hair care",
    seasonTag: "Summer",
    badgeColor: 'amber',
    icon: 'Sun',
    author: 'Salon Studio Pro',
    description: "Facials, D-Tan and waxing, plus a conditioning service and a face, neck and arms combination.",
    targetMarket: "Seasonal skin and hair appointments",
    services: [
      ...STARTER_SERVICES.filter((s) => s.category === 'D-Tan' || s.category === 'Facial' || s.category.includes('Wax')),
      {
        id: 'summer-1',
        category: 'Hair Spa',
        name: "Summer Smoothing Treatment",
        currentMenuPrice: 750,
        durationMinutes: 40,
        handsOnMinutes: 30,
        preferredStaffId: 'staff-3',
        targetMarginPercent: 40,
        gender: 'women',
        hasHairLengthMatrix: false,
        materials: [{ productId: 'prod-7', quantity: 35 }, { productId: 'prod-20', quantity: 1 }],
        description: "A short conditioning service with a smoothing finish.",
      },
      {
        id: 'summer-2',
        category: 'D-Tan',
        name: "D-Tan · Face, Neck and Arms",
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
        description: "One appointment covering the face, neck and full arms.",
      },
    ],
  }),

  'monsoon-scalp-repair': Object.freeze({
    id: 'monsoon-scalp-repair',
    title: "Monsoon hair care",
    seasonTag: "Monsoon",
    badgeColor: 'blue',
    icon: 'CloudRain',
    author: 'Salon Studio Pro',
    description: "Washes, blow-dries and longer treatments, plus two 45-minute appointments.",
    targetMarket: "Hair care in humid weather",
    services: [
      // Include the standalone styling services used in the wash bundles.
      ...STARTER_SERVICES.filter(s => ['Treatments', 'Hair Spa'].includes(s.category) ||
        (s.category === 'Hair' && !['srv-1', 'srv-2'].includes(s.id))),
      {
        id: 'monsoon-1',
        category: 'Hair Spa',
        name: "Monsoon Scalp Cleanse",
        currentMenuPrice: 950,
        durationMinutes: 45,
        handsOnMinutes: 35,
        preferredStaffId: 'staff-3',
        targetMarginPercent: 40,
        gender: 'women',
        hasHairLengthMatrix: false,
        materials: [{ productId: 'prod-1', quantity: 25 }, { productId: 'prod-8', quantity: 1 }, { productId: 'prod-20', quantity: 1 }],
        description: "A shampoo and conditioning treatment with a rinse.",
      },
      {
        id: 'monsoon-2',
        category: 'Treatments',
        name: "Express Smoothing Blow Dry",
        currentMenuPrice: 850,
        durationMinutes: 45,
        handsOnMinutes: 40,
        preferredStaffId: 'staff-2',
        targetMarginPercent: 38,
        gender: 'women',
        hasHairLengthMatrix: true,
        lengthTiers: { short: 710, medium: 850, long: 1110, extraLong: 1350 },
        materials: [{ productId: 'prod-3', quantity: 4 }, { productId: 'prod-20', quantity: 1 }],
        description: "A serum finish and blow-dry priced by hair length.",
      },
    ],
  }),

  'metro-everyday-value': Object.freeze({
    id: 'metro-everyday-value',
    title: "Everyday essentials",
    seasonTag: "Walk-ins",
    badgeColor: 'emerald',
    icon: 'Scissors',
    author: 'Salon Studio Pro',
    description: "Starter services priced at ₹1,500 or less, including cuts, root touch-ups and threading.",
    targetMarket: "Walk-ins and regular visits",
    services: [
      ...STARTER_SERVICES.filter((s) => s.currentMenuPrice <= 1500),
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
