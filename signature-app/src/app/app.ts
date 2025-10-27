import { Component } from '@angular/core';
import { SignaturePadComponent } from './signature-pad/signature-pad.component';

@Component({
  selector: 'app-root',
  imports: [SignaturePadComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'Signature App';
}
