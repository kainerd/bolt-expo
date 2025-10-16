import React from 'react';
import renderer from 'react-test-renderer';
import NotFoundScreen from '../../app/+not-found';

// Mock expo-router's Stack component
jest.mock('expo-router', () => ({
  Stack: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe('<NotFoundScreen />', () => {
  it('renders correctly', () => {
    const tree = renderer.create(<NotFoundScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });
});
