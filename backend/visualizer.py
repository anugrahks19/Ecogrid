import matplotlib
matplotlib.use('Agg') # Needed for server-side generation without GUI
import matplotlib.pyplot as plt
import io
import base64

def create_trend_chart(df, predicted_units):
    """Generates a matplotlib chart and returns it as a base64 string for the frontend"""
    plt.figure(figsize=(8, 4))
    
    # Plot historical
    plt.plot(df['Month'], df['Units'], marker='o', label='Historical Usage', color='#00d2ff', linewidth=2)
    
    # Plot prediction line connecting the last point to the new predicted point
    next_month_name = 'Apr' # Hardcoded for demo/simplicity
    plt.plot([df['Month'].iloc[-1], next_month_name], 
             [df['Units'].iloc[-1], predicted_units], 
             marker='o', linestyle='--', color='#fbbf24', label='AI Prediction', linewidth=2)
             
    plt.title('Energy Usage Trend Analysis', color='white', fontsize=14, pad=15)
    plt.xlabel('Month', color='#cbd5e1')
    plt.ylabel('Units (kWh)', color='#cbd5e1')
    
    # Styling to match the dark glassmorphism theme
    plt.grid(True, linestyle=':', alpha=0.3, color='#475569')
    ax = plt.gca()
    ax.set_facecolor('#1e293b')
    plt.gcf().patch.set_facecolor('#0f172a')
    ax.tick_params(colors='#cbd5e1')
    
    for spine in ax.spines.values():
        spine.set_color('#334155')
        
    plt.legend(facecolor='#1e293b', edgecolor='#334155', labelcolor='white')
    plt.tight_layout()
    
    # Save to buffer
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=100)
    buf.seek(0)
    
    # Encode to base64
    img_base64 = base64.b64encode(buf.read()).decode('utf-8')
    plt.close()
    
    return f"data:image/png;base64,{img_base64}"
