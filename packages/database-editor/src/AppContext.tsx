import {
  type DatabaseConfigurationData,
  type DatabaseConfigurations,
  type DatabaseEditorContext,
  type MapStringConnectionTestData,
  type ValidationResult
} from '@axonivy/database-editor-protocol';
import type { UpdateConsumer, useHistoryData } from '@axonivy/ui-components';
import { createContext, use } from 'react';

export type AppContext = {
  context: DatabaseEditorContext;
  selectedDatabase?: number;
  setSelectedDatabase: (index?: number) => void;
  projects: Array<string>;
  databaseConfigs: Array<DatabaseConfigurationData>;
  setData: UpdateConsumer<DatabaseConfigurations>;
  addDialogOpen: boolean;
  onAddDialogOpenChange: (open: boolean) => void;
  history: ReturnType<typeof useHistoryData<DatabaseConfigurations>>;
  validations: Array<ValidationResult>;
  helpUrl: string;
  connectionTestResult: MapStringConnectionTestData;
  testConnection: () => void;
  removeConnectionTestResult: (name: string) => void;
};

const AppContext = createContext<AppContext>({
  context: { app: '', project: '', file: '' },
  selectedDatabase: undefined,
  setSelectedDatabase: () => {},
  projects: [],
  databaseConfigs: [],
  validations: [],
  setData: () => {},
  addDialogOpen: false,
  onAddDialogOpenChange: () => {},
  history: { push: () => {}, undo: () => {}, redo: () => {}, canUndo: false, canRedo: false },
  helpUrl: '',
  connectionTestResult: {},
  testConnection: () => {},
  removeConnectionTestResult: () => {}
});

export const AppProvider = AppContext.Provider;

export function useAppContext(): AppContext & { setUnhistorisedDataClass: UpdateConsumer<DatabaseConfigurations> } {
  const context = use(AppContext);
  return {
    ...context,
    setData: updater => {
      context.setData(prev => {
        const newData = updater(prev);
        context.history.push(newData);
        return newData;
      });
    },
    setUnhistorisedDataClass: context.setData
  };
}
