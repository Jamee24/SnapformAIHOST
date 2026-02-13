const articles = [
  { title: 'How to Create a Matter', summary: 'Learn how to create a matter step by step.', category: 'matter', file: 'article1.html' },
  { title: 'How to Send or Fill Survey Forms', summary: 'Explains how to send or fill surveys.', category: 'survey', file: 'article2.html' },
  { title: 'Read and Accept Privacy Policy', summary: 'Explains how to read and accept the privacy policy.', category: 'Opening Survey', file: 'opening-survey1.html' },
  { title: 'How to Fill Client Information', summary: 'Explains how to fill client information.', category: 'Opening Survey', file: 'opening-survey2.html' },
  { title: 'How to Fill Decedent Information', summary: 'Explains how to fill Decedent Information.', category: 'Opening Survey', file: 'opening-survey3.html' },
  { title: 'How to Fill Decedent Assets', summary: 'Explains how to fill Decedent Assets information.', category: 'Opening Survey', file: 'opening-survey4.html' },
  { title: 'How to Fill Heirs (Next of Kin)', summary: 'Explains how to fill Heirs (Next of Kin) information.', category: 'Opening Survey', file: 'opening-survey5.html' },
  { title: 'How to Upload any supporting documents', summary: 'Explains how to upload any supporting documents.', category: 'Opening Survey', file: 'opening-survey6.html' },
  { title: 'Read and Accept Privacy Policy', summary: 'Explains how to read and accept the privacy policy.', category: 'Inventory Survey', file: 'inventory-survey-privacy-policy.html' },
  { title: 'How to Fill Client Information', summary: 'Explains how to fill client information.', category: 'Inventory Survey', file: 'inventory-survey-client-information.html' },
  { title: 'How to Fill Additional Assets', summary: 'Explains how to fill additional assets information.', category: 'Inventory Survey', file: 'inventory-survey-additional-assets.html' },
  { title: 'How to Fill Decedent Debt', summary: 'Explains how to fill decedent debt information.', category: 'Inventory Survey', file: 'inventory-survey-decedent-debt.html' },
  { title: 'How to Upload any supporting documents', summary: 'Explains how to upload any supporting documents.', category: 'Inventory Survey', file: 'inventory-survey-documents.html' },
  { title: 'How to Fill User Interview', summary: 'Explains how to fill user interview information.', category: 'Inventory Survey', file: 'inventory-survey-user-interview.html' },
  { title: 'Read and Accept Privacy Policy', summary: 'Explains how to read and accept the privacy policy.', category: 'Newly Discovered Assets', file: 'newly-discovered-asset-privacy-policy.html' },
  { title: 'How to Fill Client Information', summary: 'Explains how to fill client information.', category: 'Newly Discovered Assets', file: 'newly-discovered-asset-client-information.html' },
  { title: 'How to Fill Newly Discovered Assets', summary: 'Explains how to fill newly discovered assets information.', category: 'Newly Discovered Assets', file: 'newly-discovered-asset1.html' },
  { title: 'Read and Accept Privacy Policy', summary: 'Explains how to read and accept the privacy policy.', category: 'Accounting Survey', file: 'accounting-survey-privacy-policy.html' },
  { title: 'How to Fill Client Information', summary: 'Explains how to fill client information.', category: 'Accounting Survey', file: 'accounting-survey-client-information.html' },
  { title: 'How to Upload Documents', summary: 'Explains how to upload documents.', category: 'Accounting Survey', file: 'accounting-survey-Documents.html' },
  { title: 'How to Fill and Upload Receipts', summary: 'Explains how to fill and upload receipts.', category: 'Accounting Survey', file: 'accounting-survey-Receipts.html' },
  { title: 'How to Fill Disbursements', summary: 'Explains how to fill disbursements information.', category: 'Accounting Survey', file: 'accounting-survey-Disbursement.html' },
  { title: 'How to Fill User Interview', summary: 'Explains how to fill user interview information.', category: 'Accounting Survey', file: 'accounting-survey-user-interview.html' },
  { title: 'How to Sign Up with Work Email', summary: 'Explains how to sign up with a work email.', category: 'Sign Up/Sign In', file: 'sign-up-work-email.html' },
  { title: 'How to Sign In with Work Email', summary: 'Explains how to sign in with a work email.', category: 'Sign Up/Sign In', file: 'sign-in-work-email.html' },
  { title: 'How to Sign In with Microsoft SSO', summary: 'Explains how to sign in with Microsoft SSO.', category: 'Sign Up/Sign In', file: 'sign-in-sso.html' },
  { title: 'How to Invite Users to Our Law Firm', summary: 'Explains how to invite users to our law firm.', category: 'Invite Users', file: 'invite-user.html' },
  { title: 'How to Create an Attorney', summary: 'Learn how to create an attorney step by step.', category: 'Create Attorney', file: 'create-attorney.html' },
  { title: 'How to Transfer Assets', summary: 'Explains how to transfer assets.', category: 'Asset Transferring', file: 'asset-transferring.html' }
];

const contentArea = document.getElementById('contentArea');
const searchBar = document.getElementById('searchBar');

function showArticles(list) {
  contentArea.style.display = 'block';
  contentArea.innerHTML = '';
  list.forEach(a => {
    const card = document.createElement('div');
    card.className = 'article-card';
    card.innerHTML = `
      <h3>${a.title}</h3>
      <p>${a.summary}</p>
      <button class="read-more" data-file="${a.file}">Read More</button>
    `;
    contentArea.appendChild(card);
  });

  document.querySelectorAll('.read-more').forEach(btn => {
    btn.addEventListener('click', () => {
      fetch(btn.dataset.file)
        .then(res => res.text())
        .then(html => {
          contentArea.innerHTML = `
            <div class="full-article">
              <button class="back-btn">← Back</button>
              ${html}
            </div>
          `;
          contentArea.querySelector('.back-btn').addEventListener('click', () => {
            showArticles(list);
          });
        });
    });
  });
}

document.querySelectorAll('.category').forEach(cat => {
  cat.addEventListener('click', () => {
    const category = cat.dataset.category;
    const filtered = articles.filter(a => a.category === category);
    showArticles(filtered);
  });
});

searchBar.addEventListener('input', () => {
  const term = searchBar.value.toLowerCase();
  const filtered = articles.filter(a =>
    a.title.toLowerCase().includes(term) ||
    a.summary.toLowerCase().includes(term)
  );
  showArticles(filtered);
});
