'use client'
import {createContext, useContext, type ReactNode} from 'react'
import type {CmsPage} from '@/lib/cms/pages'
export type PublicPageCopy = Partial<CmsPage> & {artSlug?:string;resourceGrant?:string; category?:string|null;publishedTools?:string[];publishedGuides?:string[]}
const Copy = createContext<PublicPageCopy>({})
export function PublicPageCopyProvider({value,children}:{value:PublicPageCopy;children:ReactNode}) {return <Copy.Provider value={value}>{children}</Copy.Provider>}
export function usePublicPageCopy(){return useContext(Copy)}
