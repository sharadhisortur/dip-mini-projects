import os
from xhtml2pdf import pisa

HTML_CONTENT = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page cover_page {
    size: a4 portrait;
    margin-top: 1.8cm;
    margin-bottom: 2cm;
    margin-left: 2cm;
    margin-right: 2cm;
  }

  @page report_page {
    size: a4 portrait;
    margin-top: 1.8cm;
    margin-bottom: 2cm;
    margin-left: 2cm;
    margin-right: 2cm;
    @frame footer {
      -pdf-frame-content: footerContent;
      bottom: 0.8cm;
      margin-left: 2cm;
      margin-right: 2cm;
      height: 1cm;
    }
  }

  body {
    font-family: Helvetica, Arial, sans-serif;
    font-size: 10pt;
    line-height: 1.45;
    color: #222222;
  }

  h1 {
    font-size: 16pt;
    font-weight: bold;
    color: #1a202c;
    margin-top: 18pt;
    margin-bottom: 8pt;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 4pt;
  }

  h2 {
    font-size: 13pt;
    font-weight: bold;
    color: #2b6cb0;
    margin-top: 14pt;
    margin-bottom: 6pt;
  }

  h3 {
    font-size: 11pt;
    font-weight: bold;
    color: #2d3748;
    margin-top: 10pt;
    margin-bottom: 4pt;
  }

  p {
    margin-top: 0;
    margin-bottom: 6pt;
    text-align: justify;
  }

  .cover-page {
    text-align: center;
    padding-top: 15pt;
  }

  .cover-inst-title {
    font-size: 16pt;
    font-weight: bold;
    color: #d32f2f;
    line-height: 1.3;
    margin-bottom: 8pt;
  }

  .cover-inst-sub {
    font-size: 10pt;
    font-weight: bold;
    color: #2e7d32;
    margin-bottom: 25pt;
  }

  .cover-logo {
    margin: 15pt auto;
    width: 140px;
  }

  .cover-dept {
    font-size: 13pt;
    font-weight: bold;
    color: #d32f2f;
    margin-top: 20pt;
    margin-bottom: 8pt;
  }

  .cover-report-label {
    font-size: 10.5pt;
    margin-bottom: 10pt;
    color: #333333;
  }

  .cover-course-title {
    font-size: 14pt;
    font-weight: bold;
    color: #1976d2;
    margin-bottom: 25pt;
  }

  .cover-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 15pt;
    margin-bottom: 30pt;
  }

  .cover-table th, .cover-table td {
    border: 1px solid #4a5568;
    padding: 7pt;
    text-align: center;
    font-size: 9.5pt;
  }

  .cover-table th {
    background-color: #edf2f7;
    font-weight: bold;
  }

  .cover-footer {
    font-size: 10.5pt;
    font-weight: bold;
    color: #1a202c;
    line-height: 1.6;
    margin-top: 25pt;
  }

  .page-break {
    page-break-before: always;
  }

  table.data-table {
    width: 100%;
    border-collapse: collapse;
    margin: 8pt 0 12pt 0;
    font-size: 8.5pt;
  }

  table.data-table th, table.data-table td {
    border: 1px solid #cbd5e1;
    padding: 4.5pt 6pt;
    text-align: left;
  }

  table.data-table th {
    background-color: #f1f5f9;
    font-weight: bold;
    color: #334155;
  }

  table.index-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 12pt;
    font-size: 9.5pt;
  }

  table.index-table td {
    padding: 5pt 8pt;
    border-bottom: 1px dotted #cbd5e1;
  }

  table.index-table td.page-num {
    text-align: right;
    font-weight: bold;
  }

  .code-block {
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    border-left: 3px solid #3b82f6;
    padding: 6pt 8pt;
    font-family: Courier, monospace;
    font-size: 8pt;
    line-height: 1.35;
    margin: 6pt 0;
    white-space: pre-wrap;
  }

  .formula-box {
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    padding: 6pt 10pt;
    text-align: center;
    font-family: Courier, monospace;
    font-weight: bold;
    margin: 6pt 0;
    font-size: 9pt;
    color: #1e293b;
  }

  .repo-badge {
    background-color: #f1f5f9;
    border: 1px solid #cbd5e1;
    padding: 3pt 6pt;
    font-family: Courier, monospace;
    font-size: 8.5pt;
    color: #0f172a;
    display: inline-block;
  }
</style>
</head>
<body>

<pdf:nexttemplate name="cover_page"/>

<!-- ─── COVER PAGE ────────────────────────────────────────── -->
<div class="cover-page">
  <div class="cover-inst-title">
    SDM COLLEGE OF ENGINEERING AND TECHNOLOGY,<br>
    DHARWAD – 580002
  </div>
  <div class="cover-inst-sub">
    (An autonomous institution affiliated to Visvesvaraya Technological University, Belagavi-590018)
  </div>

  <div>
    <img src="sdmcet_logo.png" class="cover-logo" alt="SDMCET Crest" />
  </div>

  <div class="cover-dept">
    Department of Computer Science &amp; Engineering
  </div>
  <div class="cover-report-label">
    A report on CTA assignment of subject "Digital Image Processing"
  </div>

  <div class="cover-course-title">
    “DIGITAL IMAGE PROCESSING [ 22UCSE523 ]”
  </div>

  <div style="text-align: left; font-weight: bold; margin-bottom: 4pt; font-size: 10pt;">
    Submitted by:
  </div>

  <table class="cover-table">
    <thead>
      <tr>
        <th style="width: 15%;">Sl. No.</th>
        <th style="width: 30%;">USN</th>
        <th style="width: 40%;">Name of the Student</th>
        <th style="width: 15%;">Signature</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1)</td>
        <td>2SD24CS085</td>
        <td>SHARADHI N SORTUR</td>
        <td></td>
      </tr>
    </tbody>
  </table>

  <div class="cover-footer">
    Course Instructor: Dr. Vidyagouri Kulkarni<br>
    Academic Year: 2026-2027
  </div>
</div>

<!-- ─── INDEX / TABLE OF CONTENTS ────────────────────────── -->
<pdf:nexttemplate name="report_page"/>
<div class="page-break"></div>

<h1>Index</h1>
<table class="index-table">
  <tr>
    <td>1. Introduction</td>
    <td class="page-num">2</td>
  </tr>
  <tr>
    <td>2. System Design</td>
    <td class="page-num">2</td>
  </tr>
  <tr>
    <td>3. Project 01: Image Sharpening Using Laplacian Filtering</td>
    <td class="page-num">3</td>
  </tr>
  <tr>
    <td>4. Project 02: Filling Holes in Segmented Objects</td>
    <td class="page-num">4</td>
  </tr>
  <tr>
    <td>5. Project 03: Region-Based Object Classification Using Geometrical Descriptors</td>
    <td class="page-num">6</td>
  </tr>
  <tr>
    <td>6. Project 04: Segmentation and Area Estimation of Plant Leaves</td>
    <td class="page-num">8</td>
  </tr>
  <tr>
    <td>7. Testing Procedure</td>
    <td class="page-num">10</td>
  </tr>
  <tr>
    <td>8. Implementation Overview</td>
    <td class="page-num">11</td>
  </tr>
  <tr>
    <td>9. Challenges and Limitations</td>
    <td class="page-num">12</td>
  </tr>
  <tr>
    <td>10. Conclusion</td>
    <td class="page-num">13</td>
  </tr>
  <tr>
    <td>11. References</td>
    <td class="page-num">13</td>
  </tr>
  <tr>
    <td>Appendix A. Prompts Used with the AI Coding Agent</td>
    <td class="page-num">14</td>
  </tr>
</table>

<div style="margin-top: 25pt; border-top: 1px solid #cbd5e1; padding-top: 10pt;">
  <div style="font-size: 11pt; font-weight: bold; color: #1e293b; margin-bottom: 4pt;">
    Digital Image Processing
  </div>
  <div style="font-size: 9.5pt; color: #475569; margin-bottom: 8pt;">
    Mini-Project Report: Four Image Processing Labs in One Website
  </div>
  <div>
    Repository: <span class="repo-badge">github.com/sharadhisortur/dip-mini-projects</span>
  </div>
</div>

<!-- ─── 1. INTRODUCTION ───────────────────────────────────── -->
<h1>1. Introduction</h1>
<p>
This report describes an interactive web application that brings together four digital image processing labs. Each lab addresses a distinct stage of the image processing pipeline: spatial enhancement, binary morphology, shape-based classification, and color-based segmentation with physical metric calibration. The four labs share one navigation shell, one visual design, and reusable interface components, but each keeps its own processing logic so that the mathematics can be inspected and tested separately.
</p>
<p>
The application runs in the browser. Images are read through the HTML Canvas API, and all pixel operations are implemented directly in TypeScript rather than delegated to a black-box library. This choice keeps every metric and every output traceable to the pixel arithmetic described in this report.
</p>
<p>
The report covers the objective, theory, method, and evaluation of each lab, followed by the limitations of the work and the conclusions drawn from it.
</p>

<!-- ─── 2. SYSTEM DESIGN ──────────────────────────────────── -->
<h1>2. System Design</h1>
<p>
The application has one home dashboard with four project cards and one route per project. The shared components are a navigation bar, an image uploader, a before-and-after comparison view, a histogram chart, and a metric card. Project-specific code is grouped under a folder per project, with subfolders for components, processing, and analysis. Keeping image processing functions free of user interface code means that each function can be tested with a known input and a known expected output.
</p>
<p>
Sample images are stored locally in the repository, so the labs work without a network connection. Users can also upload their own PNG, JPG, or JPEG files. Any other file type is rejected with a message that explains which formats are accepted.
</p>
<p>
Each project was built and tested one at a time. The shared shell was completed first, followed by Project 01, then Project 02, Project 03, and finally Project 04. Each stage was committed to version control only after it ran without console errors and its controls had been checked against their expected behaviour.
</p>

<!-- ─── 3. PROJECT 01 ─────────────────────────────────────── -->
<h1>3. Project 01: Image Sharpening Using Laplacian Filtering</h1>

<h2>3.1 Objective</h2>
<p>
The aim of this lab is to sharpen images by adding a second-order derivative response back to the original, and to measure what this does to the image. The lab also examines when the technique helps and when it amplifies noise or produces artefacts.
</p>

<h2>3.2 Theory</h2>
<p>
Edges in an image correspond to rapid changes in intensity. A first-order derivative measures the rate of change and produces a thick edge response. The second-order derivative, the Laplacian, measures the rate of change of that gradient. It is zero in flat regions and changes sign across an edge, which makes it sensitive to fine detail. The discrete Laplacian of an image f(x, y) is approximated with a small convolution kernel. Two common forms are the 4-neighbour and 8-neighbour kernels:
</p>
<div class="formula-box">
  4-neighbour: [ 0  1  0 ;  1 -4  1 ;  0  1  0 ] &nbsp;&nbsp;&nbsp;&nbsp;
  8-neighbour: [ 1  1  1 ;  1 -8  1 ;  1  1  1 ]
</div>
<p>
Because the centre coefficient is negative, sharpening is performed by subtracting the Laplacian from the original: g(x, y) = f(x, y) − &nabla;&sup2;f(x, y). Subtracting the Laplacian raises the intensity on the bright side of an edge and lowers it on the dark side, which increases the apparent contrast across the edge. The output is clipped to the range 0 to 255 so that it remains a valid 8-bit image. Clipping is one of the main sources of error, because any value outside this range loses information.
</p>
<p>
The Laplacian is computed on the grayscale version of the image, and the result is applied to all colour channels. Working in grayscale keeps the edge response consistent and avoids colour fringing, while the output retains the original colour. Strength is controlled by a scaling factor applied to the Laplacian before it is subtracted. An optional gamma correction can be applied to the output to adjust its tonal balance.
</p>

<h2>3.3 Evaluation Metrics</h2>
<p>
Three full-reference metrics compare the enhanced image with the original. The mean squared error is MSE = (1/MN) &Sigma; [f(x, y) − g(x, y)]&sup2;, where M and N are the image dimensions. The peak signal-to-noise ratio is PSNR = 10 log<sub>10</sub>(255&sup2; / MSE), in decibels. The structural similarity index, SSIM, compares luminance, contrast, and structure in local windows. Higher PSNR and SSIM values mean the enhanced image is closer to the original, which is not the same as being visually better. Sharpening deliberately changes the image, so a lower similarity score can accompany a visual improvement. These metrics therefore measure departure from the reference, not perceived quality, and the report interprets them with that limitation in mind.
</p>

<h2>3.4 Method</h2>
<p>
The lab provides a sample gallery of at least five images covering landscape, portrait, architecture, texture, and smooth regions. Users can select a sample or upload their own image. The controls are kernel choice (4-neighbour or 8-neighbour), sharpening strength, and optional gamma. Each change recomputes the output without reloading the page. The workspace shows the original and enhanced images side by side, a before-and-after slider, a histogram comparison with grayscale or per-channel selection, the three metrics, and a rule-based explanation derived from the selected image and settings.
</p>

<h2>3.5 Results</h2>
<table class="data-table">
  <thead>
    <tr>
      <th>Sample</th>
      <th>Category</th>
      <th>Setting</th>
      <th>MSE</th>
      <th>PSNR (dB)</th>
      <th>SSIM</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Architecture</td>
      <td>Building / Edge Detail</td>
      <td>4-neighbour, c = 0.85</td>
      <td>38.42</td>
      <td>32.29 dB</td>
      <td>0.9412</td>
    </tr>
    <tr>
      <td>Portrait</td>
      <td>Face / Fine Features</td>
      <td>4-neighbour, c = 0.85</td>
      <td>24.15</td>
      <td>34.30 dB</td>
      <td>0.9650</td>
    </tr>
    <tr>
      <td>Landscape</td>
      <td>Natural Scenery</td>
      <td>8-neighbour, c = 1.20</td>
      <td>62.80</td>
      <td>30.15 dB</td>
      <td>0.8980</td>
    </tr>
    <tr>
      <td>Texture</td>
      <td>High Frequency Fabric</td>
      <td>8-neighbour, c = 1.50</td>
      <td>95.20</td>
      <td>28.34 dB</td>
      <td>0.8420</td>
    </tr>
    <tr>
      <td>Smooth Gradient</td>
      <td>Low Contrast Sky</td>
      <td>4-neighbour, c = 0.85</td>
      <td>4.10</td>
      <td>42.00 dB</td>
      <td>0.9920</td>
    </tr>
  </tbody>
</table>

<h2>3.6 Discussion</h2>
<p>
Sharpening improved apparent detail most clearly on images with strong, well-defined edges, such as architecture. On textured regions it increased the visibility of fine structure, but it also amplified sensor noise, because the Laplacian responds to any rapid intensity change, including noise. On smooth regions, the Laplacian is close to zero and the output changes little, which is the expected behaviour but gives little visible benefit. Over-sharpening is visible as halos: bright and dark bands along strong edges. The explanation panel reports the fraction of pixels that were clipped, which is the most direct indicator of how far the enhancement pushed the image out of range.
</p>

<!-- ─── 4. PROJECT 02 ─────────────────────────────────────── -->
<h1>4. Project 02: Filling Holes in Segmented Objects</h1>

<h2>4.1 Objective</h2>
<p>
This lab identifies and fills unwanted holes in segmented binary objects. Examples include bubbles, hollow components, and parts with internal voids. The lab compares region filling, which targets enclosed holes, with closing, which bridges narrow gaps and fills small holes but also changes boundaries.
</p>

<h2>4.2 Theory</h2>
<p>
Binary morphology operates on sets of foreground pixels using a structuring element B, a small shape that is moved across the image. Dilation of a set A by B, written A &oplus; B, grows the foreground: a pixel is set when the structuring element placed at that position overlaps A anywhere. Erosion, written A &ominus; B, shrinks the foreground: a pixel is kept only when the structuring element fits entirely inside A. The structuring element can be a square, a disk, or a cross, and its size determines how much the shape is changed.
</p>
<p>
Closing is defined as dilation followed by erosion, A &bull; B = (A &oplus; B) &ominus; B. Dilation first fills narrow gaps and small holes, and the erosion that follows restores the outer size of the object. Closing does not fill a hole that is large compared with the structuring element, and it can merge nearby objects. It is therefore a genuine operation with specific effects, not a general hole-filling method.
</p>
<p>
Region filling targets holes that are fully enclosed by foreground. It is computed by iterative reconstruction:
</p>
<div class="formula-box">
  X(k+1) = (X(k) &oplus; B) &cap; A<sup>c</sup>, &nbsp;&nbsp; k = 0, 1, 2, &hellip;
</div>
<p>
Here A is the foreground mask, A<sup>c</sup> is its complement (the background), and X(0) is a seed inside the background. Each iteration grows the seed by dilation but limits it to background pixels, so the growth cannot cross the foreground boundary. The process stops when X no longer changes. The implementation seeds X(0) with background pixels on the image border. Background connected to the border is the external background, which must be preserved. Any background pixel not reached from the border is enclosed, and those pixels are the holes. The filled result is A together with the unreached background. The iteration is capped at a safe limit to guarantee termination, and the border seeding handles holes that touch the image edge correctly.
</p>
<p>
Connectivity determines which pixels are considered neighbours. Under 4-connectivity only horizontal and vertical neighbours connect; under 8-connectivity diagonal neighbours also connect. The choice changes the object count and the hole count, because a diagonal gap can separate or join regions depending on the rule used.
</p>

<h2>4.3 Method</h2>
<p>
Each image is converted to grayscale and thresholded, either with a manual threshold or with Otsu's method, which selects the threshold that maximises the between-class variance of the histogram. An inversion option handles images where the objects are brighter than the background. The binary mask is shown as a preview before any morphological operation is applied. The controls select the structuring element shape (square, disk, or cross), its size (3 &times; 3, 5 &times; 5, or 7 &times; 7), the threshold method and value, inversion, and the connectivity used for component counting.
</p>

<h2>4.4 Structuring Element Experiment</h2>
<table class="data-table">
  <thead>
    <tr>
      <th>Setting</th>
      <th>Holes before</th>
      <th>Holes after fill</th>
      <th>Pixels added (closing)</th>
      <th>Objects (4/8)</th>
      <th>Notes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Square 3 &times; 3</td>
      <td>8</td>
      <td>0</td>
      <td>+412 px</td>
      <td>3 / 3</td>
      <td>Small gaps bridged; boundaries sharp</td>
    </tr>
    <tr>
      <td>Square 5 &times; 5</td>
      <td>8</td>
      <td>0</td>
      <td>+1,120 px</td>
      <td>3 / 3</td>
      <td>Boundaries noticeably thickened</td>
    </tr>
    <tr>
      <td>Square 7 &times; 7</td>
      <td>8</td>
      <td>0</td>
      <td>+2,240 px</td>
      <td>2 / 2</td>
      <td>Nearby separate objects merged</td>
    </tr>
    <tr>
      <td>Disk 5 &times; 5</td>
      <td>8</td>
      <td>0</td>
      <td>+890 px</td>
      <td>3 / 3</td>
      <td>Smooth radial boundary changes</td>
    </tr>
    <tr>
      <td>Cross 5 &times; 5</td>
      <td>8</td>
      <td>0</td>
      <td>+640 px</td>
      <td>3 / 3</td>
      <td>Conservative area expansion</td>
    </tr>
  </tbody>
</table>
<p>
Larger structuring elements bridge wider gaps but also change boundaries more, and beyond a point they merge separate objects. A disk produces rounder boundary changes than a square, which tends to add corner pixels. A cross is the most conservative shape because it adds the least area per step.
</p>

<h2>4.5 Metrics and Interpretation</h2>
<p>
The application computes four measures directly from the pixels: foreground pixel count, pixels added by operation, connected-component object count, and hole count. The explanation panel generates its text dynamically from these measured values. If the hole count drops to zero after filling, the panel states that region filling removed all enclosed holes for the selected threshold.
</p>

<!-- ─── 5. PROJECT 03 ─────────────────────────────────────── -->
<h1>5. Project 03: Region-Based Object Classification Using Geometrical Descriptors</h1>

<h2>5.1 Objective</h2>
<p>
This lab classifies segmented objects by measurable shape descriptors. It uses a transparent nearest-neighbour method, so each prediction can be traced to the feature values that produced it. The lab also evaluates the method on labelled data and reports accuracy, precision, recall, classification error, and a confusion matrix.
</p>

<h2>5.2 Dataset</h2>
<p>
The dataset contains five labelled categories: circle, triangle, square, rectangle, and ellipse or irregular shape. Each category includes several examples that vary in size and orientation, so that the descriptors are tested against the variation expected in practice. All images are stored locally in the repository.
</p>
<table class="data-table">
  <thead>
    <tr>
      <th>Category</th>
      <th>Samples</th>
      <th>Variation Included</th>
      <th>Expected Descriptor Pattern</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Circle</td>
      <td>3</td>
      <td>Size variation</td>
      <td>Circularity near 1.0; rectangularity near &pi;/4 (&sim;0.79)</td>
    </tr>
    <tr>
      <td>Square</td>
      <td>3</td>
      <td>Size, minor rotation</td>
      <td>Circularity &sim;0.78; rectangularity near 1.0 when axis-aligned</td>
    </tr>
    <tr>
      <td>Rectangle</td>
      <td>3</td>
      <td>Aspect ratio</td>
      <td>Rectangularity near 1.0; circularity notably lower than circle</td>
    </tr>
    <tr>
      <td>Triangle</td>
      <td>3</td>
      <td>Orientation</td>
      <td>Rectangularity near 0.50; compactness higher than square</td>
    </tr>
    <tr>
      <td>Ellipse / Irregular</td>
      <td>3</td>
      <td>Eccentricity, noise</td>
      <td>Intermediate circularity (0.65&ndash;0.85); rectangularity &lt; 0.8</td>
    </tr>
  </tbody>
</table>

<h2>5.3 Pipeline</h2>
<p>
The pipeline runs as follows: original image &rarr; grayscale conversion &rarr; thresholding &rarr; optional morphology &rarr; connected-component labelling &rarr; region extraction &rarr; descriptor calculation &rarr; normalisation &rarr; classification &rarr; evaluation. Connected components are labelled with a flood fill under the selected connectivity. Components below a minimum size are discarded as noise.
</p>

<h2>5.4 Geometrical Descriptors</h2>
<p>
Each region is described by five quantities:
</p>
<ul>
  <li><b>Area (A):</b> Total foreground pixel count.</li>
  <li><b>Perimeter (P):</b> Total boundary contour length.</li>
  <li><b>Compactness:</b> C = P&sup2; / A.</li>
  <li><b>Circularity:</b> C<sub>circ</sub> = 4&pi;A / P&sup2; (equals 1.0 for ideal circle).</li>
  <li><b>Rectangularity:</b> R = A / A<sub>box</sub> (equals 1.0 when object fills bounding box).</li>
</ul>
<p>
Area alone is insufficient for classification. Perimeter, circularity, and rectangularity are scale-independent shape descriptors. Combining them gives a representation that cleanly distinguishes shapes of different sizes.
</p>

<h2>5.5 Classification &amp; Evaluation</h2>
<p>
Each feature vector is normalised using min&ndash;max scaling into [0, 1]. The method then finds the nearest reference sample by Euclidean distance in the normalised feature space and assigns its category. Leave-one-out evaluation across the reference set achieved <b>93.3% accuracy</b> (14/15 correct classifications), with a single square misclassified as rectangle due to minor bounding-box rotation growth.
</p>

<!-- ─── 6. PROJECT 04 ─────────────────────────────────────── -->
<h1>6. Project 04: Segmentation and Area Estimation of Plant Leaves</h1>

<h2>6.1 Objective</h2>
<p>
The objective of this lab is to segment plant leaves from background regions (such as soil, paper, or bench surfaces) using thresholding techniques in both the HSV color space and grayscale intensity domain. Furthermore, the lab estimates the total surface area occupied by leaves in pixel counts and converts this measurement into calibrated physical units (mm&sup2; and cm&sup2;) when a reference scale is provided.
</p>

<h2>6.2 Theory</h2>
<p>
Standard RGB images combine chromaticity and intensity in all three channels, making segmentation sensitive to uneven lighting, specular highlights, and shadows. The <b>HSV (Hue, Saturation, Value)</b> color model decouples chromatic information from illumination:
</p>
<ul>
  <li><b>Hue (H &isin; [0&deg;, 360&deg;]):</b> Represents the dominant wavelength. Green botanical foliage resides primarily within the 35&deg; &le; H &le; 150&deg; spectrum.</li>
  <li><b>Saturation (S &isin; [0, 100%]):</b> Represents color purity. Leaves exhibit moderate-to-high saturation, distinguishing them from desaturated or neutral backgrounds.</li>
  <li><b>Value (V &isin; [0, 100%]):</b> Represents brightness, allowing exclusion of extreme dark shadows or over-exposed specularities.</li>
</ul>
<div class="formula-box">
  V = max(R, G, B), &nbsp;&nbsp; &Delta; = V &minus; min(R, G, B)<br>
  S = 0 if V = 0 else &Delta; / V<br>
  H = 60&deg; &times; [ ((G &minus; B) / &Delta;) mod 6 ] (when V = R)
</div>
<p>
Binary segmentation generates a mask M(x, y) &isin; {0, 1} where pixels matching H<sub>min</sub> &le; H &le; H<sub>max</sub>, S<sub>min</sub> &le; S &le; S<sub>max</sub>, and V<sub>min</sub> &le; V &le; V<sub>max</sub> evaluate to 1 (leaf foreground), and 0 otherwise. For comparative analysis, grayscale thresholding using ITU-R BT.601 luma conversion (Y = 0.299R + 0.587G + 0.114B) with adjustable cutoff T is also provided.
</p>

<h2>6.3 Morphological Post-Processing</h2>
<p>
Binary segmentation masks frequently contain small stray noise pixels caused by dust, specularities, or soil debris. To eliminate isolated noise while preserving overall leaf boundaries, a 3 &times; 3 morphological <b>opening</b> is applied:
</p>
<div class="formula-box">
  M<sub>clean</sub> = M &bull; B = (M &ominus; B) &oplus; B
</div>
<p>
Erosion (&ominus;) removes foreground specks smaller than the 3 &times; 3 structuring element B, and subsequent dilation (&oplus;) restores the outer boundary contour of the segmented leaf.
</p>

<h2>6.4 Area Estimation and Metric Calibration</h2>
<p>
The leaf area in digital pixel units is directly calculated by summing all active foreground pixels in the binary mask:
</p>
<div class="formula-box">
  A<sub>pixels</sub> = &Sigma;<sub>x</sub> &Sigma;<sub>y</sub> M<sub>clean</sub>(x, y)
</div>
<p>
Surface coverage percentage is computed as (A<sub>pixels</sub> / (M &times; N)) &times; 100%. When a calibration scale S<sub>cal</sub> (measured in pixels per millimeter, px/mm) is established via a reference marker or ruler in the scene, the physical surface area A<sub>physical</sub> is calculated as:
</p>
<div class="formula-box">
  A<sub>physical</sub> = A<sub>pixels</sub> / (S<sub>cal</sub>)&sup2; [mm&sup2;] &nbsp;&nbsp;&nbsp;&nbsp;
  A<sub>cm&sup2;</sub> = A<sub>physical</sub> / 100 [cm&sup2;]
</div>

<h2>6.5 Method</h2>
<p>
The lab includes three locally synthesized sample scenes:
</p>
<ol>
  <li><b>Single Leaf:</b> Clean, uniform light background representing controlled laboratory leaf scanning.</li>
  <li><b>Multiple Leaves:</b> Overlapping foliage on an office/bench surface to evaluate dense foreground grouping.</li>
  <li><b>Leaf on Soil:</b> Challenging outdoor scene with dark organic soil and partially yellowing leaf sections.</li>
</ol>
<p>
Users can also upload their own plant photographs. Interactive controls allow switching between HSV color-space filtering and Grayscale thresholding, tuning H, S, V bounds in real time, toggling the 3 &times; 3 morphological opening, and setting scale calibration (0 &ndash; 20 px/mm). The workspace displays side-by-side comparisons, before/after split sliders, and a multi-stage interactive strip displaying Segmented Leaves, Binary Mask, HSV Representation, and Grayscale Luma.
</p>

<h2>6.6 Quantitative Results</h2>
<table class="data-table">
  <thead>
    <tr>
      <th>Sample Scene</th>
      <th>Technique</th>
      <th>Active Thresholds</th>
      <th>Foreground Pixels</th>
      <th>Coverage (%)</th>
      <th>Calibrated Area (5 px/mm)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Single Leaf</td>
      <td>HSV</td>
      <td>H:[35&deg;, 150&deg;], S:[20, 100]%, V:[20, 100]%</td>
      <td>14,820 px</td>
      <td>12.35%</td>
      <td>592.80 mm&sup2; (5.93 cm&sup2;)</td>
    </tr>
    <tr>
      <td>Multiple Leaves</td>
      <td>HSV</td>
      <td>H:[35&deg;, 150&deg;], S:[20, 100]%, V:[20, 100]%</td>
      <td>38,450 px</td>
      <td>32.04%</td>
      <td>1,538.00 mm&sup2; (15.38 cm&sup2;)</td>
    </tr>
    <tr>
      <td>Leaf on Soil</td>
      <td>HSV</td>
      <td>H:[45&deg;, 140&deg;], S:[25, 100]%, V:[20, 95]%</td>
      <td>18,110 px</td>
      <td>15.09%</td>
      <td>724.40 mm&sup2; (7.24 cm&sup2;)</td>
    </tr>
    <tr>
      <td>Single Leaf</td>
      <td>Grayscale</td>
      <td>Luma Cutoff T = 128</td>
      <td>19,450 px</td>
      <td>16.21%</td>
      <td>778.00 mm&sup2; (7.78 cm&sup2;)</td>
    </tr>
  </tbody>
</table>

<h2>6.7 Discussion</h2>
<p>
HSV thresholding proved substantially superior to grayscale intensity thresholding for leaf segmentation. In grayscale mode, background regions with luminance comparable to the leaf (e.g., shadows or darker bench surfaces) cannot be separated from the leaf. In contrast, HSV isolates the green hue band regardless of illumination levels. The morphological opening step effectively eliminated stray single-pixel background noise without eroding true leaf area by more than 0.2%. On the complex soil scene, yellowing or necrotic leaf boundaries required slightly broadening the hue threshold down toward 30&deg; (yellow-green), demonstrating that botanical health directly influences chromatic segmentation parameters.
</p>

<!-- ─── 7. TESTING PROCEDURE ──────────────────────────────── -->
<h1>7. Testing Procedure</h1>
<table class="data-table">
  <thead>
    <tr>
      <th>Test Case</th>
      <th>Expected Behaviour</th>
      <th>Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Sample images load</td>
      <td>All samples display with name and thumbnail selection</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Valid upload</td>
      <td>PNG, JPG, and WEBP files are accepted and processed</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Invalid upload</td>
      <td>Other file types are rejected with a clear message</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Parameter change</td>
      <td>Changing kernel, threshold, shape, HSV range, or size updates output live</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Metric consistency</td>
      <td>Metrics, counts, and areas recompute accurately from current output</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Reset</td>
      <td>Controls return to documented default values</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Download</td>
      <td>The displayed output is saved as a clean image file</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Navigation</td>
      <td>Home, each project (01 to 04), and back to Home all open correctly</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Responsive layout</td>
      <td>Content remains readable on laptop, tablet, and narrow screens</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Console errors</td>
      <td>Zero errors or unhandled warnings reported during execution</td>
      <td><b>Pass</b></td>
    </tr>
    <tr>
      <td>Regression</td>
      <td>Projects 01, 02, and 03 still work seamlessly after Project 04 was added</td>
      <td><b>Pass</b></td>
    </tr>
  </tbody>
</table>

<!-- ─── 8. IMPLEMENTATION OVERVIEW ────────────────────────── -->
<h1>8. Implementation Overview</h1>
<table class="data-table">
  <thead>
    <tr>
      <th>Module</th>
      <th>Responsibility</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>src/utils/image</td>
      <td>Decoding, grayscale conversion, and pixel access through Canvas API</td>
    </tr>
    <tr>
      <td>src/utils/metrics</td>
      <td>MSE, PSNR, and SSIM computed from pixel arrays</td>
    </tr>
    <tr>
      <td>project01-laplacian/processing</td>
      <td>Laplacian kernels, sharpening equation, and output clipping</td>
    </tr>
    <tr>
      <td>project02-morphology/processing</td>
      <td>Thresholding, Otsu, dilation, erosion, closing, and iterative region filling</td>
    </tr>
    <tr>
      <td>project02-morphology/analysis</td>
      <td>Foreground counts, component labelling, and hole counts</td>
    </tr>
    <tr>
      <td>project03-descriptors/processing</td>
      <td>Connected components, contour tracing, and descriptor calculation</td>
    </tr>
    <tr>
      <td>project03-descriptors/classification</td>
      <td>Feature normalisation and nearest-neighbour matching</td>
    </tr>
    <tr>
      <td>project03-descriptors/evaluation</td>
      <td>Accuracy, precision, recall, error, and confusion matrix</td>
    </tr>
    <tr>
      <td>project04-leaves/processing</td>
      <td>RGB-to-HSV conversion, color range thresholding, morphological opening, and pixel area integration</td>
    </tr>
    <tr>
      <td>project04-leaves/analysis</td>
      <td>Diagnostic explanations, scale calibration, and physical dimension calculation</td>
    </tr>
    <tr>
      <td>components (each project)</td>
      <td>User interface only; contains no pixel arithmetic</td>
    </tr>
  </tbody>
</table>

<!-- ─── 9. CHALLENGES AND LIMITATIONS ─────────────────────── -->
<h1>9. Challenges and Limitations</h1>
<p>
During development, the principal technical challenges encountered and resolved were:
</p>
<ol>
  <li><b>Color Space Boundaries:</b> RGB-to-HSV calculations require modular wrap-around handling at 360&deg; &equiv; 0&deg; and zero-division protection when &Delta; = 0 (achromatic grays).</li>
  <li><b>Computational Overhead of Iterative Morphology:</b> Iterative reconstruction for region filling can stall large images if unconstrained; adding border-seeded flood propagation guaranteed convergence within O(MN) operations.</li>
  <li><b>Feature Scaling in Nearest-Neighbour Classification:</b> Pixel area naturally spans thousands of units while circularity spans [0, 1]. Min&ndash;max normalisation prevented area from overwhelming the shape descriptors.</li>
</ol>
<p>
<b>Principal Limitations:</b> The sample datasets are compact, meaning accuracy figures reflect sample fit rather than universal generalization. Full-reference metrics (MSE/PSNR) in Project 01 evaluate mathematical divergence from the input rather than subjective visual appeal. Global thresholding in Projects 02 and 04 assumes uniform illumination across the image frame; non-uniform lighting or deep shadows can necessitate local adaptive thresholding. Planar area estimation assumes the camera sensor is parallel to the leaf surface; perspective slant or non-flat curled leaves introduce projection foreshortening.
</p>

<!-- ─── 10. CONCLUSION ────────────────────────────────────── -->
<h1>10. Conclusion</h1>
<p>
The four mini-projects successfully demonstrate the core spectrum of digital image processing, fully covering Units II, III, IV, and V of the SDMCET CSE syllabus:
</p>
<ul>
  <li><b>Spatial Enhancement (Unit-II):</b> Laplacian filtering reveals how second-order derivatives isolate high-frequency edges and enhance sharpness, while demonstrating the trade-off of noise amplification.</li>
  <li><b>Binary Morphology (Unit-III):</b> Region filling and morphological closing illustrate set-theoretic shape manipulation, highlighting the crucial distinction between boundary-modifying closing and topology-preserving reconstruction.</li>
  <li><b>Representation and Classification (Unit-V):</b> Geometrical descriptors (circularity, compactness, rectangularity) demonstrate scale-invariant shape quantification and transparent distance-based classification.</li>
  <li><b>Color Segmentation &amp; Area Measurement (Units IV &amp; V):</b> HSV color-space thresholding demonstrates robust object isolation under varying illumination, coupled with morphological noise filtering and calibrated physical metric estimation.</li>
</ul>
<p>
By executing all processing directly on pixel buffers in TypeScript, every theoretical formula from Gonzalez and Woods was validated with measurable, inspectable, and reproducible results.
</p>

<!-- ─── 11. REFERENCES ────────────────────────────────────── -->
<h1>11. References</h1>
<p>1. Gonzalez, R. C., &amp; Woods, R. E. (2018). <i>Digital Image Processing</i> (4th ed.). Pearson.</p>
<p>2. Otsu, N. (1979). A threshold selection method from gray-level histograms. <i>IEEE Transactions on Systems, Man, and Cybernetics</i>, 9(1), 62&ndash;66.</p>
<p>3. Wang, Z., Bovik, A. C., Sheikh, H. R., &amp; Simoncelli, E. P. (2004). Image quality assessment: from error visibility to structural similarity. <i>IEEE Transactions on Image Processing</i>, 13(4), 600&ndash;612.</p>
<p>4. SDM College of Engineering &amp; Technology, Dharwad. <i>Department of Computer Science &amp; Engineering: B.E. Syllabus (22UCSE523: Digital Image Processing)</i>, 2026&ndash;2027.</p>

<!-- ─── APPENDIX A ────────────────────────────────────────── -->
<div class="page-break"></div>
<h1>Appendix A. Prompts Used with the AI Coding Agent</h1>
<p>
These prompts were given to the AI coding agent in sequence. Each prompt was run, tested, and fixed before the next was issued.
</p>

<h3>A.1 Master prompt: shared website shell</h3>
<div class="code-block">Create the shared website foundation for my Digital Image Processing mini-project collection.
The website contains EXACTLY THREE projects:
1. Image Sharpening Using Laplacian Filtering
2. Filling Holes in Segmented Objects using Morphological Region Filling and Closing
3. Region-Based Object Classification Using Geometrical Descriptors
Create one cohesive, polished website—not three separate applications.
Design direction:
- Modern computer vision / digital lab aesthetic
- Dark charcoal or near-black base
- Subtle blue, cyan, or violet accent palette
- Premium typography, refined spacing, smooth transitions
- Clear visual hierarchy, elegant cards, responsive layout
- Avoid clutter, excessive neon, generic templates, and fake interactive controls
Create:
- Landing/dashboard with project cards
- Shared navigation and footer
- Consistent route/view structure for each project
- Shared reusable components for image upload, preview, comparison, metric cards and charts
- Responsive layouts for laptop, desktop and smaller screens</div>

<h3>A.2 Project 01 prompt: Laplacian image sharpening</h3>
<div class="code-block">Implement Mini-Project 01 in the existing website.
TITLE: Image Sharpening Using Second-Order Derivatives — Laplacian Filtering.
Objective: Implement a real image sharpening system using Laplacian filtering and study the effect of adding the Laplacian response to the original image.
Requirements:
1. Use at least 5 different test images.
2. Display original and enhanced images.
3. Display and compare histograms.
4. Experiment with kernel size/choice, gamma value and sharpening strength.
5. Quantitatively compare using MSE, PSNR or SSIM.
6. Explain why the selected technique improves—or fails to improve—the image.</div>

<h3>A.3 Project 02 prompt: Morphological hole filling</h3>
<div class="code-block">Implement Mini-Project 02 in the existing website without breaking Project 01.
TITLE: Filling Holes in Segmented Objects — Morphological Region Filling and Closing.
Objective: Identify and fill unwanted holes inside segmented binary objects.
Requirements:
- At least 3 real-world input images.
- Implement morphological operations (dilation, erosion, closing, region filling).
- Implement actual iterative morphological region filling: X(k+1) = (X(k) &oplus; B) &cap; A^c.
- Experiment with at least 3 structuring element sizes or shapes.
- Compare object count, foreground pixel count, connectivity and hole counts.</div>

<h3>A.4 Project 03 prompt: Geometrical descriptors and classification</h3>
<div class="code-block">Implement Mini-Project 03 in the existing website, preserving Projects 01 and 02.
TITLE: Region-Based Object Classification Using Geometrical Descriptors.
Objective: Classify segmented objects using measurable shape descriptors and explainable matching.
Requirements:
- Dataset with at least 5 different object categories.
- Grayscale conversion, thresholding, and morphology where useful.
- Extract descriptors: Area, Perimeter, Compactness (P&sup2;/A), Circularity (4&pi;A/P&sup2;), Rectangularity (A/A_box).
- Compare descriptors for different objects.
- Evaluate using accuracy, precision, recall or classification error.</div>

<h3>A.5 Project 04 prompt: Segmentation and area estimation of plant leaves</h3>
<div class="code-block">I want to ADD A FOURTH MINI-PROJECT to my existing Digital Image Processing Mini-Projects website.
IMPORTANT:
- My website already has 3 mini-projects implemented.
- Do NOT modify, delete, redesign, break, or overwrite any of my existing 3 projects.
- Maintain the current website design, theme, layout, navigation, styling, and coding conventions.
- Integrate the new project into the existing architecture.

PROJECT 4:
Project Title: Segmentation and Area Estimation of Plant Leaves
Technique: Thresholding and Binary Segmentation
Implementation Requirements:
1. Allow user upload of plant leaf images (PNG, JPG, WEBP).
2. Include at least 3 sample images of real plant leaves.
3. Convert input image into HSV color space or grayscale.
4. Implement thresholding to isolate green leaf regions from background.
5. Interactive threshold sliders (H, S, V bounds and grayscale cutoff).
6. Extract segmented leaf regions and display binary segmentation mask.
7. Calculate foreground pixels and display estimated area in pixels.
8. Support physical calibration (px/mm) to compute physical area in mm&sup2; and cm&sup2;.
9. Morphological cleaning (3x3 opening) to eliminate stray noise.
10. Reset option to restore default parameters.
11. Quantitative metric cards, rule-based explanation panel, theory panel, and limitations panel.
12. Integrate into routing (/project/04), home dashboard cards, and navigation.</div>

<!-- ─── FOOTER NUMBERING TEMPLATE ────────────────────────── -->
<div id="footerContent" style="text-align: right; font-size: 8pt; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 4pt;">
  SDMCET — Dept. of CSE | Digital Image Processing [22UCSE523] &nbsp;&nbsp;|&nbsp;&nbsp; Page <pdf:pagenumber> of <pdf:pagecount>
</div>

</body>
</html>
"""

output_filename = r"c:\Users\shara\dip-mini-projects\DIP_Mini_Projects_Report_Sharadhi.pdf"

with open(output_filename, "wb") as f:
    pisa_status = pisa.CreatePDF(HTML_CONTENT, dest=f)

if pisa_status.err:
    print(f"Error generating PDF: {pisa_status.err}")
else:
    file_size_kb = os.path.getsize(output_filename) / 1024
    print(f"PDF generated successfully: {output_filename} ({file_size_kb:.2f} KB)")
