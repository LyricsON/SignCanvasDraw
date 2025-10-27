import { Component, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import SignaturePad from 'signature_pad';
import { saveAs } from 'file-saver';

type SignatureMode = 'draw' | 'name' | 'upload';

@Component({
  selector: 'app-signature-pad',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './signature-pad.component.html',
  styleUrls: ['./signature-pad.component.css']
})
export class SignaturePadComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('nameCanvas', { static: false }) nameCanvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('uploadCanvas', { static: false }) uploadCanvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('fileInput', { static: false }) fileInputRef!: ElementRef<HTMLInputElement>;

  signaturePad!: SignaturePad;
  currentMode: SignatureMode = 'draw';
  penColor: string = '#000000';
  userName: string = '';
  selectedFont: string = 'Dancing Script';
  uploadedImage: HTMLImageElement | null = null;
  
  fonts = [
    { name: 'Dancing Script', value: 'Dancing Script' },
    { name: 'Great Vibes', value: 'Great Vibes' },
    { name: 'Pacifico', value: 'Pacifico' },
    { name: 'Allura', value: 'Allura' },
    { name: 'Sacramento', value: 'Sacramento' }
  ];

  ngAfterViewInit(): void {
    this.initializeDrawCanvas();
    this.loadGoogleFonts();
    setTimeout(() => this.resizeCanvas(), 100);
    window.addEventListener('resize', this.resizeCanvas.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.resizeCanvas.bind(this));
  }

  initializeDrawCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    this.signaturePad = new SignaturePad(canvas, {
      backgroundColor: 'rgba(255, 255, 255, 0)',
      penColor: this.penColor,
      minWidth: 1,
      maxWidth: 3,
      velocityFilterWeight: 0.7
    });
  }

  initializeUploadCanvas(): void {
    const canvas = this.uploadCanvasRef.nativeElement;
    this.signaturePad = new SignaturePad(canvas, {
      backgroundColor: 'rgba(255, 255, 255, 0)',
      penColor: this.penColor,
      minWidth: 1,
      maxWidth: 3,
      velocityFilterWeight: 0.7
    });
  }

  initializeNameCanvas(): void {
    const canvas = this.nameCanvasRef.nativeElement;
    this.signaturePad = new SignaturePad(canvas, {
      backgroundColor: 'rgba(255, 255, 255, 0)',
      penColor: this.penColor,
      minWidth: 1,
      maxWidth: 3,
      velocityFilterWeight: 0.7
    });
  }

  loadGoogleFonts(): void {
    if (!document.getElementById('google-fonts')) {
      const link = document.createElement('link');
      link.id = 'google-fonts';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&family=Great+Vibes&family=Pacifico&family=Allura&family=Sacramento&display=swap';
      document.head.appendChild(link);
    }
  }

  resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    
    const oldData = this.signaturePad.toData();
    
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;
    canvas.getContext('2d')!.scale(ratio, ratio);
    
    this.signaturePad.clear();
    this.signaturePad.fromData(oldData);

    if (this.currentMode === 'name' && this.userName) {
      this.renderNameSignature();
    }
    if (this.currentMode === 'upload' && this.uploadedImage) {
      this.renderUploadedImage();
    }
  }

  setMode(mode: SignatureMode): void {
    this.currentMode = mode;

    if (mode === 'draw') {
      this.signaturePad.clear();
      this.signaturePad.on();
    } else if (mode === 'name') {
      // For name mode, initialize drawing if there's a name
      if (this.userName) {
        this.initializeNameCanvas();
        this.signaturePad.on();
      } else {
        this.signaturePad.off();
      }
    } else if (mode === 'upload') {
      // For upload mode, initialize drawing if there's an uploaded image
      if (this.uploadedImage) {
        this.initializeUploadCanvas();
        this.signaturePad.on();
      } else {
        this.signaturePad.off();
      }
    } else {
      this.signaturePad.off();
    }

    if (mode === 'name' && this.userName) {
      setTimeout(() => this.renderNameSignature(), 50);
    }
    if (mode === 'upload' && this.uploadedImage) {
      setTimeout(() => this.renderUploadedImage(), 50);
    }
  }

  changePenColor(color: string): void {
    this.penColor = color;
    this.signaturePad.penColor = color;
  }

  clear(): void {
    if (this.currentMode === 'draw') {
      this.signaturePad.clear();
    } else if (this.currentMode === 'name') {
      // Clear drawing but keep the text
      if (this.signaturePad) {
        this.signaturePad.clear();
      }
    } else if (this.currentMode === 'upload') {
      // Clear drawing but keep the uploaded image
      if (this.signaturePad) {
        this.signaturePad.clear();
      }
    }
  }

  undo(): void {
    if (this.currentMode === 'draw' || this.currentMode === 'name' || this.currentMode === 'upload') {
      const data = this.signaturePad.toData();
      if (data && data.length > 0) {
        data.pop();
        this.signaturePad.fromData(data);
      }
    }
  }

  onNameChange(): void {
    this.renderNameSignature();
    // Initialize drawing capability when name is entered
    if (this.userName && this.currentMode === 'name') {
      setTimeout(() => {
        this.initializeNameCanvas();
        this.signaturePad.on();
      }, 100);
    }
  }

  onFontChange(): void {
    this.renderNameSignature();
  }

  selectFont(fontValue: string): void {
    this.selectedFont = fontValue;
    this.renderNameSignature();
  }

  clearUpload(): void {
    this.uploadedImage = null;
    this.clearUploadCanvas();
    if (this.fileInputRef) {
      this.fileInputRef.nativeElement.value = '';
    }
  }

  renderNameSignature(): void {
    const canvas = this.nameCanvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;
    
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;
    ctx.scale(ratio, ratio);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (this.userName) {
      ctx.font = `48px '${this.selectedFont}', cursive`;
      ctx.fillStyle = this.penColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const x = canvas.offsetWidth / 2;
      const y = canvas.offsetHeight / 2;
      
      ctx.fillText(this.userName, x, y);
    }
  }

  clearNameCanvas(): void {
    const canvas = this.nameCanvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();

      reader.onload = (e: ProgressEvent<FileReader>) => {
        const img = new Image();
        img.onload = () => {
          this.uploadedImage = img;
          this.renderUploadedImage();
          // Initialize drawing capability after image is loaded
          setTimeout(() => {
            this.initializeUploadCanvas();
            this.signaturePad.on();
          }, 100);
        };
        img.src = e.target?.result as string;
      };

      reader.readAsDataURL(file);
    }
  }

  renderUploadedImage(): void {
    if (!this.uploadedImage) return;
    
    const canvas = this.uploadCanvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;
    
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;
    ctx.scale(ratio, ratio);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const maxWidth = canvas.offsetWidth * 0.8;
    const maxHeight = canvas.offsetHeight * 0.8;
    
    let width = this.uploadedImage.width;
    let height = this.uploadedImage.height;
    
    const widthRatio = maxWidth / width;
    const heightRatio = maxHeight / height;
    const scale = Math.min(widthRatio, heightRatio);
    
    width *= scale;
    height *= scale;
    
    const x = (canvas.offsetWidth - width) / 2;
    const y = (canvas.offsetHeight - height) / 2;
    
    ctx.drawImage(this.uploadedImage, x, y, width, height);
  }

  clearUploadCanvas(): void {
    const canvas = this.uploadCanvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  isEmpty(): boolean {
    if (this.currentMode === 'draw') {
      return this.signaturePad.isEmpty();
    } else if (this.currentMode === 'name') {
      return (!this.userName || this.userName.trim() === '') && this.signaturePad.isEmpty();
    } else if (this.currentMode === 'upload') {
      return !this.uploadedImage && this.signaturePad.isEmpty();
    }
    return true;
  }

  downloadPNG(): void {
    if (this.isEmpty()) {
      alert('Please create a signature first!');
      return;
    }

    let canvas: HTMLCanvasElement;

    if (this.currentMode === 'draw') {
      canvas = this.canvasRef.nativeElement;
    } else if (this.currentMode === 'name') {
      canvas = this.nameCanvasRef.nativeElement;
    } else {
      canvas = this.uploadCanvasRef.nativeElement;
    }

    // Create a new canvas with white background
    const newCanvas = document.createElement('canvas');
    const ctx = newCanvas.getContext('2d')!;
    newCanvas.width = canvas.width;
    newCanvas.height = canvas.height;

    // Fill with white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, newCanvas.width, newCanvas.height);

    // For upload mode, draw the uploaded image
    if (this.currentMode === 'upload' && this.uploadedImage) {
      const maxWidth = canvas.offsetWidth * 0.8;
      const maxHeight = canvas.offsetHeight * 0.8;

      let width = this.uploadedImage.width;
      let height = this.uploadedImage.height;

      const widthRatio = maxWidth / width;
      const heightRatio = maxHeight / height;
      const scale = Math.min(widthRatio, heightRatio);

      width *= scale;
      height *= scale;

      const x = (canvas.offsetWidth - width) / 2;
      const y = (canvas.offsetHeight - height) / 2;

      ctx.drawImage(this.uploadedImage, x, y, width, height);
    }

    // For name mode, draw the text signature first
    if (this.currentMode === 'name' && this.userName) {
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d')!;
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      tempCtx.scale(canvas.width / canvas.offsetWidth, canvas.height / canvas.offsetHeight);

      tempCtx.font = `48px '${this.selectedFont}', cursive`;
      tempCtx.fillStyle = this.penColor;
      tempCtx.textAlign = 'center';
      tempCtx.textBaseline = 'middle';

      const x = canvas.offsetWidth / 2;
      const y = canvas.offsetHeight / 2;

      tempCtx.fillText(this.userName, x, y);
      ctx.drawImage(tempCanvas, 0, 0);
    }

    // Draw the canvas content (signature or drawings)
    ctx.drawImage(canvas, 0, 0);

    newCanvas.toBlob((blob) => {
      if (blob) {
        saveAs(blob, `signature-${Date.now()}.png`);
      }
    });
  }

  downloadSVG(): void {
    if (this.isEmpty()) {
      alert('Please create a signature first!');
      return;
    }

    let svgContent = '';

    if (this.currentMode === 'draw') {
      const data = this.signaturePad.toData();
      const canvas = this.canvasRef.nativeElement;

      svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.offsetWidth}" height="${canvas.offsetHeight}">`;
      // Add white background rectangle
      svgContent += `<rect width="100%" height="100%" fill="white"/>`;

      data.forEach((stroke) => {
        if (stroke.points.length > 0) {
          const pathData = stroke.points.map((point, index) => {
            const command = index === 0 ? 'M' : 'L';
            return `${command} ${point.x} ${point.y}`;
          }).join(' ');

          const strokeColor = (stroke as any).color || this.penColor;
          svgContent += `<path d="${pathData}" stroke="${strokeColor}" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
      });

      svgContent += '</svg>';
    } else if (this.currentMode === 'name') {
      const canvas = this.nameCanvasRef.nativeElement;
      svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.offsetWidth}" height="${canvas.offsetHeight}">`;
      // Add white background rectangle
      svgContent += `<rect width="100%" height="100%" fill="white"/>`;

      // Add the text signature
      if (this.userName) {
        svgContent += `<text x="50%" y="50%" font-family="${this.selectedFont}, cursive" font-size="48" fill="${this.penColor}" text-anchor="middle" dominant-baseline="middle">${this.userName}</text>`;
      }

      // Add the drawing data
      const data = this.signaturePad.toData();
      data.forEach((stroke) => {
        if (stroke.points.length > 0) {
          const pathData = stroke.points.map((point, index) => {
            const command = index === 0 ? 'M' : 'L';
            return `${command} ${point.x} ${point.y}`;
          }).join(' ');

          const strokeColor = (stroke as any).color || this.penColor;
          svgContent += `<path d="${pathData}" stroke="${strokeColor}" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
      });

      svgContent += '</svg>';
    } else {
      const canvas = this.uploadCanvasRef.nativeElement;
      svgContent = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${canvas.offsetWidth}" height="${canvas.offsetHeight}">`;
      // Add white background rectangle
      svgContent += `<rect width="100%" height="100%" fill="white"/>`;

      // Add the uploaded image if it exists
      if (this.uploadedImage) {
        const maxWidth = canvas.offsetWidth * 0.8;
        const maxHeight = canvas.offsetHeight * 0.8;

        let width = this.uploadedImage.width;
        let height = this.uploadedImage.height;

        const widthRatio = maxWidth / width;
        const heightRatio = maxHeight / height;
        const scale = Math.min(widthRatio, heightRatio);

        width *= scale;
        height *= scale;

        const x = (canvas.offsetWidth - width) / 2;
        const y = (canvas.offsetHeight - height) / 2;

        svgContent += `<image xlink:href="${this.uploadedImage.src}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
      }

      // Add the drawing data
      const data = this.signaturePad.toData();
      data.forEach((stroke) => {
        if (stroke.points.length > 0) {
          const pathData = stroke.points.map((point, index) => {
            const command = index === 0 ? 'M' : 'L';
            return `${command} ${point.x} ${point.y}`;
          }).join(' ');

          const strokeColor = (stroke as any).color || this.penColor;
          svgContent += `<path d="${pathData}" stroke="${strokeColor}" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
      });

      svgContent += '</svg>';
    }

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    saveAs(blob, `signature-${Date.now()}.svg`);
  }
}
