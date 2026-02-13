import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HelpContentService } from '../help/help-content.service';


@Component({
  selector: 'app-help',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './help.component.html',
  styleUrls: ['./help.component.scss']
})
export class HelpComponent {

  // ------------------------------
  // 1. BIG CATEGORIES
  // ------------------------------
  categories = [
    'Getting Started',
    'User Management',
    'Attorney Setup',
    'Create/Manage Matters',
    'Survey Form Overview',
    'Opening Survey Guide',
    'Inventory Survey Guide',
    'New Assets Guide',
    'Accounting Survey Help',
    'Asset Transfer Guide'
  ];

  // ------------------------------
  // 2. ARTICLES WITH MAPPED CATEGORIES
  // ------------------------------
  articles = [
    { title: 'How to Sign Up with Work Email', summary: 'Explains how to sign up with a work email.', category: 'Getting Started', file: 'sign-up-work-email.html' },
    { title: 'How to Sign In with Work Email', summary: 'Explains how to sign in with a work email.', category: 'Getting Started', file: 'sign-in-work-email.html' },
    { title: 'How to Sign In with Microsoft SSO', summary: 'Explains how to sign in with Microsoft SSO.', category: 'Getting Started', file: 'sign-in-sso.html' },

    { title: 'How to Invite Users to Our Law Firm', summary: 'Explains how to invite users.', category: 'User Management', file: 'invite-user.html' },

    { title: 'How to Create an Attorney', summary: 'Learn how to create an attorney.', category: 'Attorney Setup', file: 'create-attorney.html' },

    { title: 'How to Create a Matter', summary: 'Learn how to create a matter.', category: 'Create/Manage Matters', file: 'article1.html' },

    { title: 'Survey Overview', summary: 'Explains how survey forms work.', category: 'Survey Form Overview', file: 'article2.html' },

    // Opening Survey Guide
    { title: 'Read and Accept Privacy Policy', summary: 'Opening Survey - Privacy Policy.', category: 'Opening Survey Guide', file: 'opening-survey1.html' },
    { title: 'How to Fill Client Information', summary: 'Client information steps.', category: 'Opening Survey Guide', file: 'opening-survey2.html' },
    { title: 'How to Fill Decedent Information', summary: 'Decedent info steps.', category: 'Opening Survey Guide', file: 'opening-survey3.html' },
    { title: 'How to Fill Decedent Assets', summary: 'Assets info steps.', category: 'Opening Survey Guide', file: 'opening-survey4.html' },
    { title: 'How to Fill Heirs (Next of Kin)', summary: 'Heirs steps.', category: 'Opening Survey Guide', file: 'opening-survey5.html' },
    { title: 'How to Upload Documents', summary: 'Upload supporting documents.', category: 'Opening Survey Guide', file: 'opening-survey6.html' },

    // Inventory Survey Guide
    { title: 'Read and Accept Privacy Policy', summary: 'Inventory privacy policy.', category: 'Inventory Survey Guide', file: 'opening-survey1.html' },
    { title: 'How to Fill Client Information', summary: 'Client info.', category: 'Inventory Survey Guide', file: 'opening-survey2.html' },
    { title: 'How to Fill Additional Assets', summary: 'Additional assets info.', category: 'Inventory Survey Guide', file: 'inventory-survey-additional-assets.html' },
    { title: 'How to Fill Decedent Debt', summary: 'Debt info.', category: 'Inventory Survey Guide', file: 'inventory-survey-decedent-debt.html' },
    { title: 'How to Upload Supporting Documents', summary: 'Document uploads.', category: 'Inventory Survey Guide', file: 'inventory-survey-documents.html' },
    { title: 'How to Fill User Interview', summary: 'User interview steps.', category: 'Inventory Survey Guide', file: 'inventory-survey-user-interview.html' },

    // Newly Discovered Assets
    { title: 'Read and Accept Privacy Policy', summary: 'New Assets privacy policy.', category: 'New Assets Guide', file: 'opening-survey1.html' },
    { title: 'How to Fill Client Information', summary: 'Client info.', category: 'New Assets Guide', file: 'opening-survey2.html' },
    { title: 'How to Fill Newly Discovered Assets', summary: 'New assets info.', category: 'New Assets Guide', file: 'newly-discovered-asset1.html' },

    // Accounting Survey
    { title: 'Privacy Policy', summary: 'Accounting privacy policy.', category: 'Accounting Survey Help', file: 'opening-survey1.html' },
    { title: 'How to Fill Client Information', summary: 'Client info.', category: 'Accounting Survey Help', file: 'opening-survey2.html' },
    { title: 'How to Upload Documents', summary: 'Upload docs.', category: 'Accounting Survey Help', file: 'accounting-survey-Documents.html' },
    { title: 'How to Fill and Upload Receipts', summary: 'Receipts upload.', category: 'Accounting Survey Help', file: 'accounting-survey-Receipts.html' },
    { title: 'How to Fill Disbursements', summary: 'Disbursement info.', category: 'Accounting Survey Help', file: 'accounting-survey-Disbursement.html' },
    { title: 'How to Fill User Interview', summary: 'Interview steps.', category: 'Accounting Survey Help', file: 'accounting-survey-user-interview.html' },

    // Asset Transfer
    { title: 'How to Transfer Assets', summary: 'Explains asset transferring.', category: 'Asset Transfer Guide', file: 'asset-transferring.html' }
  ];

  // -------------------------------------
  // Selected category + filtered articles
  // -------------------------------------
  selectedCategory = this.categories[0];
  filteredArticles = this.articles.filter(a => a.category === this.selectedCategory);
  searchTerm = '';

  selectCategory(cat: string) {
    this.selectedCategory = cat;
    this.filteredArticles = this.articles.filter(a => a.category === cat);
  }

  filterArticles() {
    const term = this.searchTerm.toLowerCase().trim();

    if (!term) {
      this.filteredArticles = this.articles.filter(
        a => a.category === this.selectedCategory
      );
      return;
    }

    // Search across title, summary, category
    this.filteredArticles = this.articles.filter(a => {
      const combined = `
      ${a.title} 
      ${a.summary} 
      ${a.category}
    `.toLowerCase();

      // support multi-word search ("create mat")
      const words = term.split(" ");

      return words.every(w => combined.includes(w));
    });
  }



  expandedArticle: string | null = null;
  expandedContentMap: { [key: string]: string } = {};


  constructor(private readonly helpContentService: HelpContentService) { }

  openArticle(article: any, cardRef: HTMLElement) {
    if (this.expandedArticle === article.file) {
      this.expandedArticle = null;
      return;
    }

    this.expandedArticle = article.file;

    const articleData = this.helpContentService.helpArticles[article.file];

    if (articleData) {
      this.expandedContentMap[article.file] = articleData.content;
    } else {
      this.expandedContentMap[article.file] = "<p>Article not found.</p>";
    }

    setTimeout(() => {
      cardRef.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 50);
  }

}
