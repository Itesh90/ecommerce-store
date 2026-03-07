/**
 * Smoke test — verifies that the test runner is correctly configured and
 * basic React rendering works as expected.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';

function HelloWorld() {
  return <p>Hello, world!</p>;
}

describe('Smoke test', () => {
  it('renders without crashing', () => {
    render(<HelloWorld />);
    expect(screen.getByText('Hello, world!')).toBeInTheDocument();
  });

  it('basic arithmetic works', () => {
    expect(1 + 1).toBe(2);
  });
});
