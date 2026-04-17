describe('User List', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/users', { fixture: 'users.json' }).as('getUsers');
    cy.intercept('GET', '**/albums?userId=*', { fixture: 'albums.json' }).as('getAlbums');
    cy.intercept('POST', '**/albums', { body: { id: 99, userId: 1, title: 'Test Album' } });
  });

  it('loads the user list, opens the album dialog on click, and shows albums', () => {
    cy.visit('/');
    cy.wait('@getUsers');

    cy.get('ul li').should('have.length.gte', 1);

    cy.get('ul li').first().click();
    cy.wait('@getAlbums');

    cy.get('.p-dialog').should('be.visible');
    cy.get('p-table tbody tr').should('have.length.gte', 1);
  });
});
