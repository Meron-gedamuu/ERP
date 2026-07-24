import * as React from 'react'
import getActiveDocumentDefinitions from '../../api/common/getActiveDocumentDefinitions';
import { useQuery } from '@tanstack/react-query';
import settingElements from '../../Utils/settingElements';
interface Documents {
    type: string,
    description: string,
    voucherDefinitions: {
        code: number,
        name: string,
        IsActive: boolean,
        IsLineItem: boolean,
    }[]
}
export const SettingContext = React.createContext<{
    documentList: Documents[],
    allSettings: {
        description: string;
        children: {
            label: string;
            path: string;
        }[];
    }[]
}>({
    documentList: [],
    allSettings: []
})
function SettingProvider({ children }: { children: React.ReactNode }) {
    const userLoggedIn = localStorage.getItem('code')
    const { data: voucherDefinitions } = useQuery({
        queryKey: ['voucherDefinitions'],
        queryFn: () => getActiveDocumentDefinitions(),
        staleTime: 15 * 60 * 1000,
        enabled: Boolean(userLoggedIn)
    })
    const [documentSettings, setDocumentSettings] = React.useState<{
        description: string;
        children: {
            label: string;
            path: string;
            code?: string;
        }[];
    }[]>([])
    React.useEffect(() => {
        if (Array.isArray(voucherDefinitions)) {
            const settings = voucherDefinitions.map((voucherDefinition: any) => {
                return {
                    description: voucherDefinition?.description,
                    children: voucherDefinition?.voucherDefinitions?.map((vDef: any) => (
                        {
                            label: vDef?.name,
                            path: `documents/${vDef?.code}`,
                            code: vDef?.code
                        }
                    ))
                }
            })
            setDocumentSettings(settings)
        }
    }, [voucherDefinitions])
    const allSettings = [...settingElements, ...documentSettings]

    return (
        <SettingContext.Provider
            value={{
                documentList: voucherDefinitions || [],
                allSettings,
            }}
        >
            {children}
        </SettingContext.Provider>
    )
}
export default SettingProvider