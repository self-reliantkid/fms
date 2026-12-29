type FigureProps = {
    label: string;
    value: string;
};

export function Figure({ label, value }: FigureProps) {
    return (
        <div>
            <p className="text-[17px] text-muted">{label}</p>
            <p className="text-[34px] leading-tight font-bold">{value}</p>
        </div>
    );
}