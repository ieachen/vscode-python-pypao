import * as vscode from 'vscode';

// Matches "# %%" and "#%%", optionally indented and optionally followed by a
// title ("# %% Load data"). Does not match commented-out magics ("# %%time").
const CELL_MARKER = /^\s*# ?%%(?:\s|$)/;

/**
 * Draw a horizontal line above every "# %%" / "#%%" line in Python editors.
 * This is purely visual: the file contents are never modified.
 */
export function registerCellSeparators(context: vscode.ExtensionContext): void {
  const separator = vscode.window.createTextEditorDecorationType({
    isWholeLine: true,
    borderWidth: '1px 0 0 0',
    borderStyle: 'solid',
    borderColor: new vscode.ThemeColor('editorLineNumber.foreground'),
  });

  const update = (editor: vscode.TextEditor) => {
    editor.setDecorations(separator, findCellMarkers(editor.document));
  };

  const updateDocument = (document: vscode.TextDocument) => {
    vscode.window.visibleTextEditors
      .filter((editor) => editor.document === document)
      .forEach(update);
  };

  context.subscriptions.push(
    separator,
    vscode.window.onDidChangeVisibleTextEditors((editors) => editors.forEach(update)),
    vscode.workspace.onDidChangeTextDocument((e) => updateDocument(e.document)),
    // Also fires when a document's language mode changes.
    vscode.workspace.onDidOpenTextDocument(updateDocument)
  );

  vscode.window.visibleTextEditors.forEach(update);
}

function findCellMarkers(document: vscode.TextDocument): vscode.Range[] {
  if (document.languageId !== 'python') {
    return [];
  }

  const ranges: vscode.Range[] = [];
  for (let i = 0; i < document.lineCount; i++) {
    if (CELL_MARKER.test(document.lineAt(i).text)) {
      ranges.push(new vscode.Range(i, 0, i, 0));
    }
  }
  return ranges;
}
