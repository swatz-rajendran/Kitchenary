# Culinage Logo Design

## Logo Concept
Culinage combines "Cuisine" and "Collage" - representing a collection of culinary creations.

## Design Elements
- **Chef's Hat**: Traditional culinary symbol
- **Recipe Book**: Represents recipe collection/storage
- **Color Scheme**: Warm culinary colors (orange #FF6B35, cream #FFE5D9, brown #8B4513)

## SVG Logo Code
```svg
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FFE5D9;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#FF6B35;stop-opacity:1" />
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#00000040"/>
    </filter>
  </defs>

  <!-- Background -->
  <circle cx="256" cy="256" r="256" fill="url(#bgGradient)"/>

  <!-- Chef's hat -->
  <g transform="translate(256, 180)" filter="url(#shadow)">
    <ellipse cx="0" cy="20" rx="45" ry="15" fill="#FFFFFF" stroke="#333" stroke-width="2"/>
    <polygon points="-35,20 -25,-10 0,-25 25,-10 35,20" fill="#FFFFFF" stroke="#333" stroke-width="2"/>
    <rect x="-35" y="15" width="70" height="4" fill="#FF6B35"/>
  </g>

  <!-- Recipe book -->
  <g transform="translate(256, 300)">
    <rect x="-8" y="-40" width="16" height="80" fill="#8B4513" rx="2"/>
    <rect x="-60" y="-35" width="50" height="70" fill="#FFFFFF" stroke="#DDD" stroke-width="1" rx="2"/>
    <rect x="10" y="-35" width="50" height="70" fill="#FFFFFF" stroke="#DDD" stroke-width="1" rx="2"/>
  </g>

  <!-- App name -->
  <text x="256" y="420" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#333">
    Culinage
  </text>
</svg>
```

## Required Icon Files & Sizes

Replace these files in the `/assets/` folder:

### **Main App Icon**
- **File**: `icon.png`
- **Size**: 1024×1024px
- **Use**: Main app icon for iOS/Android

### **Adaptive Icon (Android)**
- **File**: `adaptive-icon.png`
- **Size**: 1024×1024px
- **Use**: Android adaptive icon foreground
- **Note**: Solid background color #FFE5D9

### **Favicon (Web)**
- **File**: `favicon.png`
- **Size**: 192×192px (also create 512×512px version)
- **Use**: Browser tab icon

### **Splash Screen**
- **File**: `splash-icon.png`
- **Size**: 1024×1024px
- **Use**: App loading screen
- **Note**: Should work on background color #FFE5D9

## Color Palette
- **Primary**: #FF6B35 (Coral Orange)
- **Secondary**: #FFE5D9 (Light Peach)
- **Accent**: #8B4513 (Brown)
- **Text**: #333333 (Dark Gray)
- **Background**: #FFFFFF (White)

## Implementation Steps

### Step 1: Generate Icon Files
1. Copy the SVG code from this document
2. Go to an online SVG to PNG converter (like cloudconvert.com or svg2png.com)
3. Convert to PNG at each required size
4. Ensure transparent background where needed

### Step 2: Replace Asset Files
1. Navigate to your project's `/assets/` folder
2. Replace the existing files:
   - `icon.png` (1024×1024)
   - `adaptive-icon.png` (1024×1024)
   - `favicon.png` (192×192)
   - `splash-icon.png` (1024×1024)

### Step 3: Test Icon Display
1. Run `npm run web` to test web favicon
2. Build for mobile to test app icons
3. Check that logos display correctly on all platforms

## Logo Features in Final Icons

Your generated icons should include:
- ✅ Chef's hat with orange stripe
- ✅ Open recipe book with lined pages
- ✅ "Culinage" text (may be scaled down for smaller icons)
- ✅ Warm gradient background (peach to orange)
- ✅ Clean, professional appearance
