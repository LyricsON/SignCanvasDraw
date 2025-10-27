# Signature Pad Component - Usage Guide

This is a standalone Angular signature component that you can easily integrate into your existing Angular project.

## Features

- **Three Signature Modes:**
  - **Draw**: Freehand drawing with mouse or touch support
  - **Name**: Type your name and convert it to a stylish signature with custom fonts
  - **Upload**: Import an image to use as your signature

- **Export Options:**
  - Download signatures as PNG
  - Download signatures as SVG

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

- **Customization:**
  - Color picker for pen/text color
  - Multiple font styles for name mode
  - Clear and undo functionality

## Quick Integration

To integrate this component into your existing Angular project:

### 1. Copy the Component Files

Copy the following files to your project:

```
src/app/signature-pad/
├── signature-pad.component.ts
├── signature-pad.component.html
└── signature-pad.component.css
```

### 2. Install Dependencies

```bash
npm install signature_pad file-saver
npm install --save-dev @types/file-saver
```

### 3. Use the Component

Since this is a standalone component, you can import it directly:

```typescript
import { SignaturePadComponent } from './signature-pad/signature-pad.component';

@Component({
  selector: 'app-your-component',
  imports: [SignaturePadComponent],
  template: `<app-signature-pad></app-signature-pad>`
})
export class YourComponent {}
```

### 4. Optional: Add Google Fonts

The component automatically loads Google Fonts for the signature styles. No additional configuration needed!

## Component API

The component is fully self-contained and doesn't require any inputs or outputs by default. However, you can easily extend it by:

- Adding `@Output()` events to emit signature data to parent components
- Adding `@Input()` properties to customize colors, fonts, or canvas size
- Accessing component methods directly using `@ViewChild()`

## Example Extension

If you want to get the signature data in your parent component:

```typescript
// In signature-pad.component.ts, add:
@Output() signatureCreated = new EventEmitter<string>();

// In the download methods, emit the data:
this.signatureCreated.emit(canvas.toDataURL());
```

## Browser Compatibility

Works in all modern browsers that support:
- Canvas API
- Touch events
- File download API

## License

This component is part of your Angular project and follows your project's license.
