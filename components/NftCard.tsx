import * as React from 'react';
import type { SkillNFT } from '../types';

const NftCard: React.FC<{ nft: SkillNFT }> = ({ nft }) => {
    const download = () => {
        const blob = new Blob([JSON.stringify(nft.certificateData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Certificate-${nft.taskTitle}.json`;
        link.click();
    };

    return (
        <div className="bg-base-200 rounded-[2rem] border border-base-300 p-6 shadow-xl text-center">
            <img src={nft.imageUrl} className="h-24 w-24 rounded-full mx-auto mb-4 border-2 border-brand-primary p-1" alt="Badge" />
            <h3 className="font-black text-sm uppercase tracking-tighter">{nft.taskTitle}</h3>
            <p className="text-[10px] text-content-200 mt-1">Issued: {nft.issueDate}</p>
            <button onClick={download} className="mt-4 w-full bg-brand-primary/10 text-brand-primary py-2 rounded-xl text-[10px] font-black uppercase border border-brand-primary/20 hover:bg-brand-primary hover:text-white transition-all">
                Download Blockcert
            </button>
        </div>
    );
};
export default NftCard;