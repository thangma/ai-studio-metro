import * as THREE from 'three';

/**
 * Procedural texture generator for metro station architectural surfaces.
 * 100% generated in HTML5 Canvas, strictly zero external 404 assets.
 */

// Helper to create CanvasTexture with SRGBColorSpace and high repeat/wrap
function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}

// 1. Polished Terrazzo / Granite Floor Tile
export function createFloorTileTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx) => {
    // Base warm grey granite
    ctx.fillStyle = '#e2ded9';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle stone specks
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = Math.random() * 2 + 0.5;
      const shade = Math.random();
      ctx.fillStyle = shade > 0.6 ? '#ffffff' : shade > 0.3 ? '#b8b2a8' : '#736d65';
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // 4 tiles with thin dark grout lines (600x600mm tile scale)
    ctx.strokeStyle = '#9e9890';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 256, 256);
    ctx.strokeRect(256, 0, 256, 256);
    ctx.strokeRect(0, 256, 256, 256);
    ctx.strokeRect(256, 256, 256, 256);
  }, 12, 12);
}

// 2. Tactile Warning Paver (Yellow raised ridges for platform & stair edges)
export function createTactileTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = '#f5b800';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#d99f00';
    for (let y = 16; y < 256; y += 32) {
      ctx.fillRect(0, y, 256, 12);
    }

    // Specular highlight on ridges
    ctx.fillStyle = '#ffe066';
    for (let y = 16; y < 256; y += 32) {
      ctx.fillRect(0, y, 256, 3);
    }
  }, 1, 10);
}

// 3. Architectural Concrete Panels (Tunnel & station walls)
export function createConcreteWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = '#9c9a96';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle concrete grain
    for (let i = 0; i < 6000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#b8b6b2' : '#7d7b78';
      ctx.globalAlpha = 0.12;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    ctx.globalAlpha = 1.0;

    // Formwork seams (large 2m x 1m precast panels)
    ctx.strokeStyle = '#5a5855';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 512, 256);
    ctx.strokeRect(0, 256, 512, 256);

    // Formwork tie rod indentations
    const dots = [
      [32, 32], [480, 32], [32, 224], [480, 224],
      [32, 288], [480, 288], [32, 480], [480, 480]
    ];
    dots.forEach(([x, y]) => {
      ctx.fillStyle = '#474643';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c2b29';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }, 8, 4);
}

// 4. Street Asphalt & Sidewalk
export function createAsphaltTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = '#2b2c2e';
    ctx.fillRect(0, 0, 512, 512);

    // Asphalt noise
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#404245' : '#1e1f20';
      ctx.globalAlpha = 0.15;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    ctx.globalAlpha = 1.0;

    // White dashed road striping down center
    ctx.fillStyle = '#e8eaed';
    ctx.fillRect(246, 30, 20, 160);
    ctx.fillRect(246, 310, 20, 160);
  }, 4, 16);
}

// 5. Wayfinding Signboard Textures
export function createSignboardTexture(
  vietnamese: string,
  english: string,
  iconType: 'arrow_down' | 'arrow_straight' | 'train' | 'exit' = 'train',
  bgColor = '#0f4c81'
): THREE.CanvasTexture {
  return makeCanvasTexture(1024, 256, (ctx) => {
    // Header band
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 1024, 256);

    // Yellow accent stripe on top
    ctx.fillStyle = '#f5a623';
    ctx.fillRect(0, 0, 1024, 12);

    // Icon on the left
    ctx.fillStyle = '#ffffff';
    if (iconType === 'train') {
      // Train emblem
      ctx.beginPath();
      ctx.roundRect(40, 50, 90, 140, 16);
      ctx.fill();
      ctx.fillStyle = bgColor;
      // Train windshield
      ctx.fillRect(52, 65, 66, 45);
      // Headlights
      ctx.fillStyle = '#ffde59';
      ctx.beginPath();
      ctx.arc(62, 140, 8, 0, Math.PI * 2);
      ctx.arc(108, 140, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (iconType === 'arrow_down') {
      ctx.beginPath();
      ctx.moveTo(85, 60);
      ctx.lineTo(85, 170);
      ctx.lineTo(55, 140);
      ctx.moveTo(85, 170);
      ctx.lineTo(115, 140);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else if (iconType === 'exit') {
      ctx.fillStyle = '#10b981';
      ctx.fillRect(35, 50, 100, 140);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('EXIT', 45, 130);
    }

    // Typography
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 56px "Segoe UI", Roboto, sans-serif';
    ctx.fillText(vietnamese, 160, 115);

    ctx.fillStyle = '#c7d2fe';
    ctx.font = '400 36px "Segoe UI", Roboto, sans-serif';
    ctx.fillText(english, 160, 175);

    // Line 3 badge
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.roundRect(870, 75, 110, 90, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('L3', 900, 138);
  });
}

// 6. Alstom Metropolis Train Exterior Decals (Cyan & Yellow livery + Logo)
export function createTrainLiveryTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(1024, 512, (ctx) => {
    // Brushed metallic silver base
    ctx.fillStyle = '#c4c8cb';
    ctx.fillRect(0, 0, 1024, 512);

    // Hanoi Metro / Alstom Turquoise speed stripe
    ctx.fillStyle = '#00a39b';
    ctx.fillRect(0, 220, 1024, 55);

    // Accent Lemon Yellow speed stripe
    ctx.fillStyle = '#e6c619';
    ctx.fillRect(0, 275, 1024, 18);

    // Black window band
    ctx.fillStyle = '#1b1e22';
    ctx.fillRect(0, 80, 1024, 130);

    // Alstom Metropolis logo
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('ALSTOM Metropolis', 60, 360);

    ctx.fillStyle = '#333333';
    ctx.font = '500 24px sans-serif';
    ctx.fillText('HANOI METRO LINE 3 • MRB VIETNAM', 60, 400);

    // Car number
    ctx.fillStyle = '#00a39b';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('M-301', 900, 360);
  });
}

// 7. Train Destination Display Screen (Glowing LED Matrix)
export function createDestinationDisplayTexture(text: string): THREE.CanvasTexture {
  return makeCanvasTexture(512, 128, (ctx) => {
    ctx.fillStyle = '#0a0d10';
    ctx.fillRect(0, 0, 512, 128);

    ctx.fillStyle = '#ff9900';
    ctx.font = 'bold 44px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 64);
  });
}

// 8. Platform Screen Door (PSD) Glass Graphic Texture
export function createPSDDoorTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 512, (ctx) => {
    // Mostly transparent glass with frosted warning lines
    ctx.clearRect(0, 0, 256, 512);

    // Stainless steel framing border
    ctx.strokeStyle = '#8a9299';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 242, 498);

    // Frosted privacy / safety manifestation dots at waist level
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let y = 230; y <= 270; y += 10) {
      for (let x = 20; x < 236; x += 18) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Door indicator arrow & "MIND THE GAP" text
    ctx.fillStyle = 'rgba(0, 163, 155, 0.8)';
    ctx.beginPath();
    ctx.roundRect(40, 290, 176, 36, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CẨN THẬN KHE HỞ', 128, 314);
  });
}

// 9. Ceiling Linear LED Fixture Texture
export function createCeilingLEDTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 512, (ctx) => {
    // Dark grey acoustic slatted ceiling
    ctx.fillStyle = '#1c1e22';
    ctx.fillRect(0, 0, 256, 512);

    // Slats
    ctx.fillStyle = '#111315';
    for (let x = 0; x < 256; x += 16) {
      ctx.fillRect(x, 0, 4, 512);
    }

    // Bright central continuous LED diffuser
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(108, 0, 40, 512);

    // Soft glow edges
    ctx.fillStyle = '#e8f0fe';
    ctx.fillRect(104, 0, 4, 512);
    ctx.fillRect(148, 0, 4, 512);
  }, 4, 16);
}

// 10. Architectural Stair Step Tread with Yellow Non-Slip Nosing
export function createStairTreadTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (ctx) => {
    // Polished dark grey granite tread
    ctx.fillStyle = '#4a4d52';
    ctx.fillRect(0, 0, 256, 256);

    // Stone grain
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#61656b' : '#323438';
      ctx.globalAlpha = 0.2;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    ctx.globalAlpha = 1.0;

    // Bright yellow high-contrast nosing stripe along the front edge (first 40px)
    ctx.fillStyle = '#f5b800';
    ctx.fillRect(0, 0, 256, 42);

    // Dual textured grip ribs on nosing
    ctx.fillStyle = '#d49b00';
    ctx.fillRect(0, 10, 256, 6);
    ctx.fillRect(0, 24, 256, 6);

    // Front edge highlight
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(0, 0, 256, 3);

    // Rear riser shadow line
    ctx.fillStyle = '#1e2022';
    ctx.fillRect(0, 250, 256, 6);
  }, 1, 1);
}

// 11. Escalator Step Metal Cleats with Yellow Safety Demarcation Borders
export function createEscalatorStepTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (ctx) => {
    // Dark metallic ribbed background
    ctx.fillStyle = '#2a2c30';
    ctx.fillRect(0, 0, 256, 256);

    // Vertical metal ridges / cleats
    for (let x = 0; x < 256; x += 8) {
      ctx.fillStyle = '#484c52';
      ctx.fillRect(x, 0, 4, 256);
      ctx.fillStyle = '#1c1e20';
      ctx.fillRect(x + 4, 0, 4, 256);
    }

    // Safety yellow borders on both left, right, and rear
    ctx.fillStyle = '#f5b800';
    ctx.fillRect(0, 0, 16, 256); // Left edge border
    ctx.fillRect(240, 0, 16, 256); // Right edge border
    ctx.fillRect(0, 0, 256, 14); // Front comb border
    ctx.fillRect(0, 242, 256, 14); // Rear comb border
  }, 1, 1);
}

// 12. Metro System Line Map Poster
export function createMetroMapPosterTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 512);

    // Header bar
    ctx.fillStyle = '#0072b2';
    ctx.fillRect(0, 0, 512, 65);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('ĐƯỜNG SẮT ĐÔ THỊ HÀ NỘI', 25, 42);

    // Line 3 Turquoise route
    ctx.strokeStyle = '#00a39b';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(40, 220);
    ctx.lineTo(200, 220);
    ctx.lineTo(340, 320);
    ctx.lineTo(470, 320);
    ctx.stroke();

    // Stations
    const stations = [
      { name: 'Nhổn', x: 60, y: 220 },
      { name: 'Cầu Diễn', x: 130, y: 220 },
      { name: 'Ga Trung Tâm', x: 200, y: 220, current: true },
      { name: 'Cầu Giấy', x: 270, y: 270 },
      { name: 'Kim Mã', x: 340, y: 320 },
      { name: 'Cát Linh', x: 410, y: 320 },
      { name: 'Ga Hà Nội', x: 470, y: 320 },
    ];

    stations.forEach((st) => {
      ctx.fillStyle = st.current ? '#ff2244' : '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.current ? 10 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = st.current ? '#ff2244' : '#1e293b';
      ctx.font = st.current ? 'bold 15px sans-serif' : '500 13px sans-serif';
      ctx.fillText(st.name, st.x - 20, st.y - 14);
    });

    // You are here badge
    ctx.fillStyle = '#ff2244';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('● BẠN ĐANG Ở ĐÂY (YOU ARE HERE)', 40, 470);
  });
}

// 13. Convenience Store Illuminated Signboard ("METRO MART 24/7")
export function createConvenienceStoreSignTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(1024, 256, (ctx) => {
    // Deep vibrant teal-emerald background
    const grad = ctx.createLinearGradient(0, 0, 1024, 0);
    grad.addColorStop(0, '#044e45');
    grad.addColorStop(0.5, '#0b7264');
    grad.addColorStop(1, '#044e45');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 256);

    // Glowing border
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 1004, 236);

    // 24/7 Badge (Orange-yellow circle)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(110, 128, 70, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('24', 110, 122);
    ctx.font = 'bold 26px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('HOURS', 110, 160);

    // Main Brand text
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 76px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('METRO MART', 220, 135);

    // Subtitle
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '600 32px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('CỬA HÀNG TIỆN ÍCH • CONVENIENCE STORE', 224, 188);

    // Modern shopping bag icon
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(900, 75, 75, 85);
    ctx.beginPath();
    ctx.arc(937, 75, 24, Math.PI, 0);
    ctx.stroke();
  });
}

// 14. Supermarket / Convenience Store Shelf Inventory (Chips, snacks, ramen)
export function createSnackShelfTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx) => {
    // Background dark shelf backplate
    ctx.fillStyle = '#26292e';
    ctx.fillRect(0, 0, 512, 512);

    // 4 shelves
    const shelfHeight = 128;
    for (let s = 0; s < 4; s++) {
      const sy = s * shelfHeight;

      // Metal shelf rack
      ctx.fillStyle = '#3f444c';
      ctx.fillRect(0, sy + 115, 512, 13);
      ctx.fillStyle = '#10b981'; // Green price tag rail
      ctx.fillRect(0, sy + 120, 512, 7);

      // Colorful snack packages along shelf
      const numItems = 10;
      const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#06b6d4'];
      for (let i = 0; i < numItems; i++) {
        const itemX = i * 50 + 6;
        const color = colors[(s * 3 + i) % colors.length];
        
        ctx.fillStyle = color;
        ctx.fillRect(itemX, sy + 18, 42, 96);

        // Package branding / logo detail
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(itemX + 4, sy + 30, 34, 16);
        ctx.fillStyle = '#000000';
        ctx.fillRect(itemX + 8, sy + 55, 26, 4);
        ctx.fillRect(itemX + 8, sy + 65, 20, 3);
        ctx.fillRect(itemX + 8, sy + 74, 24, 3);

        // Highlight sheen
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(itemX + 2, sy + 20, 6, 90);
      }
    }
  }, 2, 2);
}

// 15. Beverage Cooler Glass Front (Chilled drinks, sodas, bottled tea & coffee)
export function createDrinkCoolerTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx) => {
    // Chilled cool blue/white back illumination
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // 4 cooler wire racks
    const shelfH = 128;
    for (let s = 0; s < 4; s++) {
      const sy = s * shelfH;
      // Chrome wire shelf
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, sy + 118, 512, 10);

      // Bottles and cans
      const numBottles = 14;
      const bottleColors = ['#dc2626', '#16a34a', '#2563eb', '#d97706', '#7c3aed', '#0284c7', '#059669'];
      for (let b = 0; b < numBottles; b++) {
        const bx = b * 36 + 6;
        const col = bottleColors[(s * 2 + b) % bottleColors.length];

        if (s % 2 === 0) {
          // Beverage bottle shape (tapered neck + cap)
          ctx.fillStyle = col;
          ctx.fillRect(bx + 6, sy + 28, 22, 88);
          // Neck
          ctx.fillRect(bx + 11, sy + 12, 12, 18);
          // White cap
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(bx + 10, sy + 6, 14, 8);
          // Label
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(bx + 6, sy + 50, 22, 28);
          ctx.fillStyle = col;
          ctx.fillRect(bx + 8, sy + 58, 18, 6);
        } else {
          // Aluminium soda can shape
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(bx + 4, sy + 20, 26, 96, 4);
          ctx.fill();
          // Silver rims
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(bx + 5, sy + 20, 24, 6);
          ctx.fillRect(bx + 5, sy + 110, 24, 6);
          // Bold branding
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(bx + 6, sy + 45, 22, 40);
        }

        // Frost / condensation reflection
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(bx + 8, sy + 24, 4, 75);
      }
    }

    // Outer glass frame with slight frost
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 506, 506);
  });
}

