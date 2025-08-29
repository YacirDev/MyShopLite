import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../lib/api';

const product: Product = {
  id: '1',
  name: 'Test Product',
  description: 'Desc',
  price: 9.99,
  image: 'https://picsum.photos/200',
};

test('renders product info and handles press', () => {
  const onPress = jest.fn();
  const { getByLabelText } = render(<ProductCard product={product} onPress={onPress} />);
  const card = getByLabelText('Test Product, $9.99');
  fireEvent.press(card);
  expect(onPress).toHaveBeenCalled();
});
