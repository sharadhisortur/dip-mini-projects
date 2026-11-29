# Digital Image Processing — Interactive Laboratory Website

[![React](https://img.shields.io/badge/React-19-blue.svg?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-purple?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Canvas API](https://img.shields.io/badge/HTML5-Canvas%20API-orange?logo=html5)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

An interactive, responsive web application containing **four complete Digital Image Processing (DIP) mini-projects**. Built for the **Course Technical Activity (CTA) assignment** under the Department of Computer Science & Engineering, **SDM College of Engineering and Technology (SDMCET), Dharwad**.

All digital image processing algorithms run **100% client-side in the browser** directly on pixel buffers via TypeScript and the HTML5 Canvas API — no external backend, Python service, or black-box computer vision libraries (such as OpenCV) required at runtime.

---

## Academic Context

- **Institution:** SDM College of Engineering and Technology, Dharwad – 580002
- **Affiliation:** Autonomous Institution affiliated to Visvesvaraya Technological University (VTU)
- **Department:** Computer Science & Engineering
- **Course:** Digital Image Processing [`22UCSE523`] (III Year B.E. CSE, 2026–2027)
- **Student:** Sharadhi N Sortur (USN: `2SD24CS085`)
- **Course Instructor:** Dr. Vidyagouri Kulkarni
- **Academic Report:** [`DIP_Mini_Projects_Report_Sharadhi.pdf`](./DIP_Mini_Projects_Report_Sharadhi.pdf)

---

## Syllabus Alignment

Each mini-project maps directly to the standard Rafael C. Gonzalez & Richard E. Woods *Digital Image Processing* syllabus:

| Unit | Syllabus Topic | Mini-Project | Key Algorithms & Methods |
| :--- | :--- | :--- | :--- |
| **Unit-II** | Intensity Transformations & Spatial Filtering | **Project 01: Laplacian Sharpening** | Second-order derivative masks ($\nabla^2 f$), Subtractive sharpening ($g = f - c\nabla^2 f$), Gamma correction ($\gamma$), RGB/Luma Histograms, MSE, PSNR, SSIM |
| **Unit-III** | Morphological Image Processing | **Project 02: Morphological Hole Filling** | Dilation ($\oplus$), Erosion ($\ominus$), Closing ($A \bullet B$), Iterative Morphological Reconstruction ($X_{k+1} = (X_k \oplus B) \cap A^c$), Structuring Element Lab (Disk, Square, Cross) |
| **Unit-V** | Representation & Description | **Project 03: Geometrical Descriptors** | Connected Component Analysis, Regional Descriptors: Area ($A$), Perimeter ($P$), Compactness ($P^2/A$), Circularity ($4\pi A / P^2$), Rectangularity ($A / A_{\text{box}}$), Min-Max Normalized Nearest-Neighbour Classification |
| **Units IV & V** | Image Segmentation & Regional Descriptors | **Project 04: Plant Leaf Segmentation** | RGB $\rightarrow$ HSV Color-Space Conversion, Green-Band Thresholding ($35^\circ \le H \le 150^\circ$), Grayscale Luma Cutoff, $3\times3$ Morphological Opening Noise Filtering, Pixel Area Counting & Physical Calibration ($\text{px/mm} \rightarrow \text{mm}^2/\text{cm}^2$) |

---

## Mini-Projects Overview

### Project 01 — Image Sharpening Using Laplacian Filtering
- **Focus:** Second-order spatial differentiation and high-frequency edge isolation.
- **Kernels:** Supports both 4-neighbour (axial) and 8-neighbour (diagonal) discrete Laplacian convolution masks.
- **Sharpening Formulation:** $g(x, y) = f(x, y) - c \cdot \nabla^2 f(x, y)$ with optional output gamma transform $s = r^\gamma$.
- **Live Histograms:** Real-time 256-bin area charts comparing original vs. sharpened intensity spreads across Grayscale, Red, Green, and Blue channels.
- **Objective Metrics:** Quantitative computation of Mean Squared Error (MSE), Peak Signal-to-Noise Ratio (PSNR in dB), and Structural Similarity Index (SSIM).

### Project 02 — Filling Holes in Segmented Objects
- **Focus:** Binary mathematical morphology and topology-preserving reconstruction.
- **Iterative Region Filling:** Seeds exterior background at image borders and iteratively dilates with intersection against complement mask until convergence: $X_{k+1} = (X_k \oplus B) \cap A^c$.
- **Morphological Closing:** Genuine implementation ($A \bullet B = (A \oplus B) \ominus B$) highlighting how closing bridges gaps and alters outer boundaries vs. interior hole removal.
- **Structuring Element Lab:** Interactive experiments across Square, Disk, and Cross structuring elements in $3\times3$, $5\times5$, and $7\times7$ dimensions with component & hole count tracking.

### Project 03 — Region-Based Object Classification Using Geometrical Descriptors
- **Focus:** Shape representation, feature extraction, and explainable pattern recognition.
- **Dataset:** Reference catalog across 5 canonical classes: Circle, Square, Rectangle, Triangle, and Ellipse/Irregular.
- **Regional Descriptors:** Computes Area ($A$), Contour Perimeter ($P$), Compactness ($P^2/A$), Circularity ($\frac{4\pi A}{P^2}$), and Rectangularity ($A / A_{\text{box}}$).
- **Classification & Validation:** Min-max normalized Euclidean nearest-neighbour classification with full leave-one-out confusion matrix and accuracy/precision/recall evaluation.

### Project 04 — Segmentation and Area Estimation of Plant Leaves
- **Focus:** Color-space segmentation and physical surface metric calibration.
- **HSV Isolation:** Real-time sliders for Hue ($H_{\min} - H_{\max}$), Saturation ($S_{\min} - S_{\max}$), and Brightness Value ($V_{\min} - V_{\max}$) to separate foliage from complex backgrounds (such as brown soil or bench tops).
- **Grayscale Alternative:** Optional ITU-R BT.601 luma thresholding for comparative technique evaluation.
- **Noise Cleanup:** $3\times3$ morphological opening ($M \circ B = (M \ominus B) \oplus B$) to eliminate background speckles.
- **Metric Calibration:** Real-time estimation of pixel area and calibrated physical surface area ($A_{\text{physical}} = A_{\text{pixels}} / S_{\text{cal}}^2$) in $\text{mm}^2$ and $\text{cm}^2$.

---

## Common Features & Architecture

- **Visual Theme:** Premium modern dark-graphite aesthetic (`#0b0f17` base with slate borders and cyan/emerald/blue accents).
- **Split Comparison Tool:** Built-in side-by-side viewports and draggable before/after split slider with zoom/pan capabilities.
- **Local Sample Galleries:** Canvas-synthesized local test images for every lab (zero broken external image URLs) plus drag-and-drop file upload (PNG, JPG, WEBP).
- **Diagnostic Insights:** Dynamic rule-based explanation panels interpreting clipping, over-sharpening, hole closure, and classification confidences.
- **Educational Panels:** Collapsible theory panels and technical limitations sections for each lab.

---

## Repository Structure

```
dip-mini-projects/
├── DIP_Mini_Projects_Report_Sharadhi.pdf  # Complete course submission report
├── build_pdf.py                          # Report PDF generation script
├── sdmcet_logo.png                       # SDMCET crest emblem
├── index.html                            # HTML entry point with Inter & JetBrains Mono
├── package.json                          # Dependencies & scripts
├── vite.config.ts                        # Vite configuration
├── src/
│   ├── main.tsx                          # React DOM root
│   ├── App.tsx                           # Application routes (/, /project/01-04)
│   ├── index.css                         # Tailwind CSS 4 theme tokens & utilities
│   ├── components/
│   │   ├── Layout/                       # MainLayout wrapper
│   │   ├── Navbar/                       # Sticky navigation header
│   │   ├── Footer/                       # Course info & project footer
│   │   ├── Card/                         # Reusable ProjectCard & SVG thumbnails
│   │   ├── ImageUploader/                # Drag-and-drop file uploader
│   │   ├── ImageComparison/              # Before/after slider & side-by-side viewer
│   │   ├── HistogramChart/               # Recharts-powered 256-bin histogram
│   │   └── MetricCard/                   # Accent-styled quantitative metric card
│   ├── pages/
│   │   ├── Home.tsx                      # Dashboard with 4 project cards & lab overview
│   │   └── projects/
│   │       ├── Project01.tsx             # Laplacian sharpening workspace
│   │       ├── Project02.tsx             # Morphological hole-filling workspace
│   │       ├── Project03.tsx             # Shape classification workspace
│   │       └── Project04.tsx             # Leaf segmentation & area workspace
│   ├── projects/
│   │   ├── project01-laplacian/          # Laplacian kernels, stats & metrics
│   │   ├── project02-morphology/         # Erosion, dilation, opening, reconstruction
│   │   ├── project03-descriptors/        # Connected components, shapes & classifier
│   │   └── project04-leaves/             # HSV converter, area calibration & metrics
│   └── utils/
│       ├── image/imageIO.ts              # Canvas-based ImageData loader & converters
│       └── metrics/imageMetrics.ts       # Pixel-level MSE, PSNR, SSIM, histograms
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [npm](https://www.npmjs.com/) (v9.0.0 or higher)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/sharadhisortur/dip-mini-projects.git
   cd dip-mini-projects
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Build for production:**
   ```bash
   npm run build
   ```
   Generates production-ready, minified static assets in the `dist/` directory.

---

## References

1. Gonzalez, R. C., & Woods, R. E. (2018). *Digital Image Processing* (4th ed.). Pearson.
2. Otsu, N. (1979). A threshold selection method from gray-level histograms. *IEEE Transactions on Systems, Man, and Cybernetics*, 9(1), 62–66.
3. Wang, Z., Bovik, A. C., Sheikh, H. R., & Simoncelli, E. P. (2004). Image quality assessment: from error visibility to structural similarity. *IEEE Transactions on Image Processing*, 13(4), 600–612.
4. SDM College of Engineering & Technology, Dharwad. *Department of Computer Science & Engineering: B.E. Syllabus (22UCSE523: Digital Image Processing)*, 2026–2027.

---

## License

This project is developed as an academic course technical activity for educational purposes.
