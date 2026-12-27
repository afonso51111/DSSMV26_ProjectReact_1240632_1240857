/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

// Sem sessão guardada, a app abre no ecrã de entrar na conta
test('abre no ecrã de entrar quando não há sessão', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });

  const texts = renderer!.root
    .findAll((node) => typeof node.props.children === 'string')
    .map((node) => node.props.children);
  expect(texts).toContain('Entrar na conta');
  expect(texts).toContain('Não tens conta? Regista-te');
});
