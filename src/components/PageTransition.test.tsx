import { render } from '@testing-library/react';
import PageTransition from './PageTransition';

describe('PageTransition', () => {
  it('renderiza conteúdo filho', () => {
    const { getByText } = render(
      <PageTransition>
        <div>Conteúdo</div>
      </PageTransition>,
    );
    expect(getByText('Conteúdo')).toBeInTheDocument();
  });
});
