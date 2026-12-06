import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { setSsrRouteContext } from './utils/sitePaths';

export function renderRouteToHtml(route: string): string {
  setSsrRouteContext(route);
  return renderToString(
    <React.StrictMode>
      <App initialRoute={route} />
    </React.StrictMode>
  );
}
