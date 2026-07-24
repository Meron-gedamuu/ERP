interface ItemSettingProps {
    type: 1 | 2,
    description: string
}
export default function ItemSettings({ type, description }: ItemSettingProps) {
    return (
        <h2>
            {description}
        </h2>
    )
}