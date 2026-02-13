// signwell-page.component.ts
import { AfterViewInit, Component, EventEmitter, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

// global object from the script in index.html
declare const SignWellEmbed: any;

@Component({
  selector: 'app-signwell-page',
  standalone: true,
  template: `
    <div
      id="signwell-container"
      style="width: 100vw; height: 100vh; margin: 0; padding: 0;">
    </div>
  `,
  styles: [`
    ::ng-deep #SignWell-Modal-Embedded{
      z-index: 1050 !important;
    }
  `]
})
export class SignWellPageComponent implements AfterViewInit {
  private defaultSigningUrl = 'https://www.signwell.com/docs/53e9428999/';
  private signWellEmbed: any;
  @Output() signCompleted = new EventEmitter<any>();
  @Output() signClosed = new EventEmitter<any>();

  constructor(private route: ActivatedRoute) {}
  ngAfterViewInit(): void {
    const urlFromQuery = this.route.snapshot.queryParamMap.get('url');
    const signingUrl = urlFromQuery || this.defaultSigningUrl;
    if (signingUrl !== this.defaultSigningUrl) {
      this.openSignWell(signingUrl);
    }
  }

  openSignWell(url: string): void {
    this.signWellEmbed = new SignWellEmbed({
      url: url,
      container: '#signwell-container',
      allowDecline: false,
      hideCloseButton: false,
      events: {
        completed: (e: any) => {
          this.signCompleted.emit(e);
          this.closeSignWell();
        },
        closed: (e: any) => {
          this.signClosed.emit(e);
          this.closeSignWell();
        }
      }
    });

    this.signWellEmbed.open();
  }

  closeSignWell(): void {
    if (this.signWellEmbed) {
      this.signWellEmbed.close();
    }
  }
}
