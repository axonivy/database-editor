import { Flex, Label } from '@axonivy/ui-components';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ImportPage } from '../WizardContent';
import { Timeline } from './Timeline';

const pages: Array<ImportPage> = [
  {
    page: (
      <Flex>
        <Label>Test</Label>
      </Flex>
    ),
    requiredData: true,
    identifier: 'test-page',
    title: 'TestPage'
  },
  {
    page: (
      <Flex>
        <Label>Test</Label>
      </Flex>
    ),
    requiredData: true,
    identifier: 'test-page-2',
    title: 'OtherPage'
  }
];

describe('Timeline', () => {
  it('renders timeline', async () => {
    render(<Timeline pages={pages} active={0} setActive={() => {}} />);
    const elements = await screen.findAllByText(/Page$/);
    expect(elements).toHaveLength(2);
  });
});
