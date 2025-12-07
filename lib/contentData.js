// Sample content data for menus and hotspots
export const contentData = {
  menus: {
    architecture: {
      title: {
        EN: 'Architecture',
        AR: 'العمارة'
      },
      description: {
        EN: 'Explore the architectural marvels of this heritage site, featuring intricate designs and construction techniques from ancient times.',
        AR: 'استكشف المعجزات المعمارية لهذا الموقع التراثي، مع تصاميم معقدة وتقنيات بناء من العصور القديمة.'
      },
      media: {
        images: [
          '/images/architecture/overview.jpg',
          '/images/architecture/detail1.jpg'
        ]
      }
    },
    history: {
      title: {
        EN: 'History',
        AR: 'التاريخ'
      },
      description: {
        EN: 'Discover the rich history of this site, from its founding to its role in shaping the region\'s cultural landscape.',
        AR: 'اكتشف التاريخ الغني لهذا الموقع، منذ تأسيسه وحتى دوره في تشكيل المشهد الثقافي للمنطقة.'
      },
      media: {
        images: [
          '/images/history/timeline.jpg',
          '/images/history/artifacts.jpg'
        ],
        video: '/videos/history/documentary.mp4'
      }
    },
    artifacts: {
      title: {
        EN: 'Artifacts',
        AR: 'القطع الأثرية'
      },
      description: {
        EN: 'View rare artifacts discovered at this site, each telling a unique story of the people who lived here.',
        AR: 'اعرض القطع الأثرية النادرة التي تم اكتشافها في هذا الموقع، وكل منها يحكي قصة فريدة للأشخاص الذين عاشوا هنا.'
      },
      media: {
        images: [
          '/images/artifacts/pottery.jpg',
          '/images/artifacts/jewelry.jpg',
          '/images/artifacts/tools.jpg'
        ]
      }
    }
  },
  hotspots: {
    main_entrance: {
      title: {
        EN: 'Main Entrance',
        AR: 'المدخل الرئيسي'
      },
      description: {
        EN: 'The grand entrance showcases the architectural prowess of the builders with its imposing structure and decorative elements.',
        AR: 'يعرض المدخل الرئيسي المهارة المعمارية للمعماريين من خلال هيكله المهيب وعناصره الزخرفية.'
      },
      media: {
        images: [
          '/images/hotspots/entrance/exterior.jpg',
          '/images/hotspots/entrance/detail.jpg'
        ]
      },
      childHotspots: [
        { id: 'central_dome', title: { EN: 'Central Dome', AR: 'القبة المركزية' } }
      ]
    },
    central_dome: {
      title: {
        EN: 'Central Dome',
        AR: 'القبة المركزية'
      },
      description: {
        EN: 'The magnificent dome represents the pinnacle of engineering achievement, with its complex geometric patterns and acoustic properties.',
        AR: 'تمثل القبة الرائعة الذروة في الإنجاز الهندسي، مع أنماطها الهندسية المعقدة وخصائصها الصوتية.'
      },
      media: {
        images: [
          '/images/hotspots/dome/interior.jpg',
          '/images/hotspots/dome/structure.jpg'
        ]
      }
    },
    ancient_wall: {
      title: {
        EN: 'Ancient Wall',
        AR: 'الجدار القديم'
      },
      description: {
        EN: 'These ancient walls have stood the test of time, showcasing construction techniques that have been preserved through generations.',
        AR: 'لقد صمدت هذه الجدران القديمة أمام اختبار الزمن، مما يُظهر تقنيات البناء التي حافظ عليها الأجيال.'
      },
      media: {
        images: [
          '/images/hotspots/wall/structure.jpg',
          '/images/hotspots/wall/detail.jpg'
        ]
      }
    }
  }
};