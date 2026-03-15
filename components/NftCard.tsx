import * as React from 'react';
import type { SkillNFT } from '../types';

const NftCard: React.FC<{ nft: SkillNFT }> = ({ nft }) => {
    const handleDownload = () => {
        const blob = new Blob([JSON.stringify(nft.certificateData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Blockcert-${nft.taskTitle}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-[#1E293B] rounded-[2.5rem] border border-slate-700 p-6 shadow-2xl text-center group hover:border-brand-primary/50 transition-all">
            <img src={nft.imageUrl} className="h-24 w-24 rounded-full mx-auto mb-4 border-2 border-brand-primary p-1 group-hover:scale-110 transition-transform" alt="Badge" />
            <h3 className="font-black text-sm uppercase tracking-tighter text-white line-clamp-1">{nft.taskTitle}</h3>
            <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">Issued {nft.issueDate}</p>
            <button onClick={handleDownload} className="mt-6 w-full py-2 bg-brand-primary/10 text-brand-primary border border-brand-primary/30 rounded-xl text-[10px] font-black uppercase hover:bg-brand-primary hover:text-white transition-all">
                Download Blockcert
            </button>
        </div>
    );
};
export default NftCard;